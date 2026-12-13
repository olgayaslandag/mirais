/**
 * Backend /api/v1 API'sinin JSON kaynaklarına karşılık gelen TypeScript tipleri.
 *
 * Kaynak: backend/app/Http/Resources/Api/V1/*.php
 * Tüm alan adları backend'in response formatıyla birebir aynıdır (snake_case).
 */

export interface Media {
  id: number;
  uuid: string;
  name: string;
  file_name: string;
  mime_type: string;
  size: number;
  disk: string;
  folder_id: number | null;
  url: string;
  alt_text: string | null;
}

export interface Seo {
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  noindex: boolean;
  nofollow: boolean;
  og_title: string | null;
  og_description: string | null;
  og_image: Media | null;
  twitter_title: string | null;
  twitter_description: string | null;
  twitter_image: Media | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  type: "product" | "post";
  parent_id: number | null;
  order: number;
  locale: string;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  site: string | null;
  description: string | null;
  order: number;
  locale: string;
  logo: Media | null;
}

/** Backend ProductResource + ProductDetailResource alanları */
export interface Product {
  id: number;
  title: string;
  slug: string;
  sku: string | null;
  price: number;
  sale_price: number | null;
  effective_price: number;
  currency: string;
  stock_status: string | null;
  stock_quantity: number | null;
  is_in_stock: boolean;
  short_description: string | null;
  description: unknown[];
  description_html: string;
  /** Backend custom_fields içinde `{tr, en}` veya düz metin olabilir */
  specifications: Array<{ columns: string[]; rows: string[][] }> | Record<string, unknown>[];
  custom_fields: Array<Record<string, unknown>> | Record<string, unknown>;
  locale: string;
  status: string | null;
  created_at: string | null;
  updated_at: string | null;
  categories: Category[];
  tags: Array<{ id: number; name: string; slug: string }>;
  featured_image: Media | null;
  media: Media | null;
  brand: { id: number; name: string; slug: string; logo_url: string | null } | null;
  video_ids: string[] | null;
  translation_locales: string[];
  aliases: string[];
  seo: Seo | null;
  gallery?: Media[];
}

export interface Job {
  slug: string;
  title: string;
  location: string;
  department: string;
  experience: string;
  type: string;
  skills: string[];
  description: string | null;
  active: boolean;
  order: number;
  locale: string;
}

export interface Author {
  id: number;
  name: string;
  slug?: string;
  avatar?: Media | null;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: unknown[];
  content_html?: string;
  custom_fields: Record<string, unknown>;
  locale: string;
  status: string | null;
  is_featured: boolean;
  view_count: number;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  author: Author | null;
  categories: Category[];
  tags: Array<{ id: number; name: string; slug: string }>;
  featured_image: Media | null;
  media: Media | null;
  seo: Seo | null;
}

export interface Page {
  id: number;
  title: string;
  slug: string;
  content: unknown[];
  content_html?: string;
  custom_fields: Record<string, unknown>;
  template: string | null;
  locale: string;
  status: string | null;
  parent_id: number | null;
  order: number;
  parent: Page | null;
  children: Page[];
  featured_image: Media | null;
  media: Media | null;
  seo: Seo | null;
}

export interface ApiListResponse<T> {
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

export interface ApiSingleResponse<T> {
  data: T;
}

export interface SettingsResponse {
  data: {
    settings: Record<string, unknown>;
    settings_by_group: Record<string, Record<string, unknown>>;
    locales: Array<{ code: string; name: string; is_active: boolean }>;
    seo: Seo;
  };
}
