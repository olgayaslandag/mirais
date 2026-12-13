/**
 * Sunucu taraflı API istemcisi.
 *
 * Next.js 15 server component'leri için `fetch` sarmalayıcısı. `cache()` +
 * `next: { revalidate }` kombinasyonu, aynı istek içinde istek başına
 * tekilleştirme (dedupe) sağlar ve yanıtlar panel değişikliklerinden sonra
 * makul sürede tazelenir.
 *
 * `lib/api.ts` istemci taraflıdır (tarayıcı fetch); bu dosya server-only'dır.
 */

import { cache } from "react";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

/** Panel değişikliklerinin API'ye yansıması için önbellek ömrü (saniye) */
export const DEFAULT_REVALIDATE = 60;

export interface Paginated<T> {
  data: T[];
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    [key: string]: unknown;
  };
  links?: Record<string, unknown>;
}

export interface Single<T> {
  data: T;
}

/**
 * API isteği atar ve JSON gövdesini döndürür.
 *
 * Hata durumunda `ApiError` fırlatılır; çağıran sayfa bunu yakalayıp
 * `notFound()` veya hata sınırı ile karşılayabilir.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly url: string,
    public readonly body: unknown = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = Omit<RequestInit, "body" | "method"> & {
  method: string;
  path: string;
  body?: unknown;
  revalidate?: number | false;
  query?: Record<string, string | number | boolean | undefined | null>;
};

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  if (!query) {
    return url;
  }

  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    search.set(key, String(value));
  }

  const serialized = search.toString();

  return serialized ? `${url}?${serialized}` : url;
}

/**
 * İstek başına tekilleştirilmiş GET sarmalayıcısı.
 *
 * `cache()` sayesinde aynı render geçişinde aynı URL+seçeneklerle yapılan
 * çağrılar tek ağ isteğine düşer.
 */
async function request<T>(options: RequestOptions): Promise<T> {
  const url = buildUrl(options.path, options.query);

  const init: RequestInit = {
    method: options.method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
    // Sunucu tarafı önbellek: panel içeriği `CachePublicResponses`
    // middleware'i ile ~60 sn önbelleklendiği için aynı süre uygulanır.
    next: { revalidate: options.revalidate === undefined ? DEFAULT_REVALIDATE : options.revalidate },
  };

  if (options.body !== undefined) {
    init.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, init);

  const contentType = response.headers.get("content-type") ?? "";

  let payload: unknown = null;

  if (contentType.includes("application/json")) {
    payload = await response.json();
  } else {
    payload = await response.text();
  }

  if (!response.ok) {
    const message =
      (payload as { message?: string } | null)?.message ??
      `API isteği başarısız: ${response.status}`;

    throw new ApiError(message, response.status, url, payload);
  }

  return payload as T;
}

/** Aynı istek içinde tekilleştirilmiş GET (server component'ler için). */
export const apiGet = cache(<T>(path: string, options: Omit<RequestOptions, "method" | "path"> = {}) =>
  request<T>({ ...options, method: "GET", path }),
);

/** POST (form gönderimi, bülten aboneliği). */
export function apiPost<T>(path: string, body: unknown, options: Omit<RequestOptions, "method" | "path" | "body"> = {}): Promise<T> {
  return request<T>({ ...options, method: "POST", path, body });
}

export { API_BASE_URL as baseUrl };