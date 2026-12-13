// /frontend/lib/api.ts
//
// İstemci taraflı (tarayıcı) API yardımcıları. Sunucu component'lerinde
// `@/lib/api/server` kullanın; bu dosya form gönderimi, bülten aboneliği gibi
// etkileşimli istemciler içindir.

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "/api/v1").replace(/\/+$/, "");

export interface ApiResponse<T = unknown> {
  data: T | null;
  error: string | null;
  loading: boolean;
  status: number | null;
}

export async function apiRequest<T = unknown>(params: {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  data?: unknown;
  headers?: Record<string, string>;
  credentials?: RequestCredentials;
}): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${params.path.startsWith("/") ? params.path : `/${params.path}`}`;

  const options: RequestInit = {
    method: params.method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...params.headers,
    },
    credentials: params.credentials,
  };

  if (params.method !== "GET" && params.method !== "DELETE" && params.data !== undefined) {
    options.body = JSON.stringify(params.data);
  }

  try {
    const response = await fetch(url, options);
    const status = response.status;
    const contentType = response.headers.get("content-type") ?? "";

    let data: unknown = null;
    let error: string | null = null;

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = text === "" ? null : text;
    }

    if (!response.ok) {
      const message = (data as { message?: string } | null)?.message;
      error = message ?? `HTTP ${status}: ${response.statusText}`;
    }

    return { data: data as T | null, error, loading: false, status };
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "Ağ hatası";
    return { data: null, error: message, loading: false, status: null };
  }
}

export function get<T = unknown>(path: string): Promise<ApiResponse<T>> {
  return apiRequest<T>({ method: "GET", path });
}

export function post<T = unknown>(path: string, data: unknown): Promise<ApiResponse<T>> {
  return apiRequest<T>({ method: "POST", path, data });
}

export function put<T = unknown>(path: string, data: unknown): Promise<ApiResponse<T>> {
  return apiRequest<T>({ method: "PUT", path, data });
}

export function patch<T = unknown>(path: string, data: unknown): Promise<ApiResponse<T>> {
  return apiRequest<T>({ method: "PATCH", path, data });
}

export function del<T = unknown>(path: string): Promise<ApiResponse<T>> {
  return apiRequest<T>({ method: "DELETE", path });
}
