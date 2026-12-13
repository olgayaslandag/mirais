import { apiGet } from "@/lib/api/server";

/* ------------------------------------------------------------------ *
 * Tipler (frontend'in beklediği format - mevcut bileşenlerle uyumlu)
 * ------------------------------------------------------------------ */
export type Locale = "tr" | "en";

export type SpecTable = {
  columns: string[];
  rows: string[][];
};

export type ProductTab = {
  title: string;
  id?: string;
  html?: string;
  specs?: SpecTable;
};

export type CategoryIntro = {
  html: string;
  specs: SpecTable | null;
};

export type Category = {
  slug: string;
  parent: string | null;
  brand: string;
  names: { tr: string; en: string };
  descriptions: { tr: string; en: string };
  image: string | null;
  aliases: { tr: string[]; en: string[] };
  intro: { tr: CategoryIntro | null; en: CategoryIntro | null };
};

export type Product = {
  id: number;
  slug: string;
  aliases: string[];
  brand: string;
  brandSlug: string;
  categories: string[];
  images: string[];
  videos: string[];
  name: string;
  shortDescription: string;
  descriptionHtml: string;
  specs?: SpecTable;
  tabs: ProductTab[];
  seoDescription: string;
  fallbackFrom?: Locale;
  translations: Locale[];
};

export type Brand = {
  slug: string;
  names: { tr: string; en: string };
  logo: string;
  site: string;
  descriptions: { tr: string; en: string };
};

/* ------------------------------------------------------------------ *
 * Sabit kategori sıralaması
 * ------------------------------------------------------------------ */
export const HOME_CATEGORY_ORDER: string[] = [
  "emniyetli-bicaklar",
  "emniyetli-kaplar",
  "hazneli-platformlar",
  "guvenli-dolaplar",
  "varil-emniyet-urunleri",
  "endustriyel-kullukler",
];

const IMAGE_PLACEHOLDER = "/assets/img/products/hazneli-platformlar.jpg";

const TR_CHAR_MAP: Record<string, string> = {
  ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", I: "i", İ: "i", i: "i",
  ö: "o", Ö: "o", ş: "s", Ş: "s", ü: "u", Ü: "u", â: "a", Â: "a",
  î: "i", Î: "i", û: "u", Û: "u",
};

const UPLOADS_URL_RE =
  /^https?:\/\/(?:(?:www\.)?mirais\.com\.tr|localhost\/mirais)\/wp-content\/uploads\/(.+)$/i;

function normalizeImageUrl(url: string): string {
  if (typeof url !== "string" || !url) return IMAGE_PLACEHOLDER;
  const match = UPLOADS_URL_RE.exec(url.trim());
  if (!match) return url;
  let rel = match[1].split("?")[0].split("#")[0];
  try {
    rel = decodeURIComponent(rel);
  } catch {
    /* bozuk encoding: olduğu gibi devam */
  }
  const extMatch = /\.([a-z0-9]+)$/i.exec(rel);
  const ext = (extMatch?.[1] ?? "jpg").toLowerCase();
  const stem = extMatch ? rel.slice(0, rel.length - ext.length - 1) : rel;
  const slug = stem
    .replace(/[çÇğĞıIİiöÖşŞüÜâÂîÎûÛ]/g, (ch) => TR_CHAR_MAP[ch] ?? ch)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `/assets/img/products/${slug || "image"}.${ext}`;
}

/* ------------------------------------------------------------------ *
 * API Response types (from types.ts)
 * ------------------------------------------------------------------ */
interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  type: "product" | "post";
  parent_id: number | null;
  order: number;
  locale: string;
  image?: { url: string; alt_text: string | null } | null;
  media?: { url: string; alt_text: string | null } | null;
  featured_image?: { url: string; alt_text: string | null } | null;
}

interface ApiBrand {
  id: number;
  name: string;
  slug: string;
  site: string | null;
  description: string | null;
  order: number;
  locale: string;
  logo: {
    url: string;
  } | null;
}

interface ApiProduct {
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
  specifications: Array<{ columns: string[]; rows: string[][] }> | Record<string, unknown>[];
  custom_fields: Array<Record<string, unknown>> | Record<string, unknown>;
  locale: string;
  status: string | null;
  created_at: string | null;
  updated_at: string | null;
  categories: ApiCategory[];
  tags: Array<{ id: number; name: string; slug: string }>;
  featured_image: {
    url: string;
    alt_text: string | null;
  } | null;
  media: {
    url: string;
    alt_text: string | null;
  } | null;
  brand: { id: number; name: string; slug: string; logo_url: string | null } | null;
  video_ids: string[] | null;
  translation_locales: string[];
  aliases: string[];
  seo: {
    meta_description: string | null;
  } | null;
  gallery?: Array<{
    url: string;
    alt_text: string | null;
  }>;
}

interface ApiListResponse<T> {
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

/* ------------------------------------------------------------------ *
 * Raw data fetchers (cached per request via apiGet)
 * ------------------------------------------------------------------ */
async function fetchCategories(): Promise<ApiCategory[]> {
  try {
    const response = await apiGet<ApiListResponse<ApiCategory>>('/categories?type=product&per_page=100');
    return response.data;
  } catch {
    // Backend erişilemezse (build-time, backend kapalı) boş liste dön
    return [];
  }
}

async function fetchBrands(): Promise<ApiBrand[]> {
  try {
    const response = await apiGet<ApiListResponse<ApiBrand>>('/brands?per_page=100');
    return response.data;
  } catch {
    return [];
  }
}

async function fetchProducts(locale: Locale): Promise<ApiProduct[]> {
  try {
    const response = await apiGet<ApiListResponse<ApiProduct>>(`/products?per_page=100&locale=${locale}`);
    return response.data;
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ *
 * Mappers: API response -> Frontend format
 * ------------------------------------------------------------------ */
function mapCategory(api: ApiCategory): Category {
  return {
    slug: api.slug,
    parent: api.parent_id ? null : null, // Will be resolved via ID lookup if needed
    brand: "", // Brand not directly in category API, resolved later
    names: {
      tr: api.locale === "tr" ? api.name : "",
      en: api.locale === "en" ? api.name : "",
    },
    descriptions: {
      tr: api.locale === "tr" ? (api.description ?? "") : "",
      en: api.locale === "en" ? (api.description ?? "") : "",
    },
    image: (() => {
      const raw = api.featured_image?.url ?? api.media?.url ?? api.image?.url ?? null;
      // ponytail: API'den gelen mutlak URL'leri yerel statik yola çevirir;
      // normalizeImageUrl eşleşmezse URL olduğu gibi döner (remotePatterns'a eklenmeli).
      return raw ? normalizeImageUrl(raw) : null;
    })(),
    aliases: { tr: [], en: [] },
    intro: { tr: null, en: null },
  };
}

function mapBrand(api: ApiBrand): Brand {
  return {
    slug: api.slug,
    names: {
      tr: api.locale === "tr" ? api.name : api.name,
      en: api.locale === "en" ? api.name : api.name,
    },
    logo: api.logo?.url ?? `/assets/img/brands/${api.slug}.png`,
    site: api.site ?? "",
    descriptions: {
      tr: api.locale === "tr" ? (api.description ?? "") : "",
      en: api.locale === "en" ? (api.description ?? "") : "",
    },
  };
}

function mapProduct(api: ApiProduct): Product {
  const brandName = api.brand?.name ?? "";
  const brandSlug = api.brand?.slug ?? "";

  const images: string[] = [];
  if (api.featured_image?.url) images.push(api.featured_image.url);
  if (api.gallery) {
    for (const g of api.gallery) {
      if (g.url && !images.includes(g.url)) images.push(g.url);
    }
  }
  if (images.length === 0) images.push(IMAGE_PLACEHOLDER);

  // Convert specifications to SpecTable if available
  let specs: SpecTable | undefined;
  if (Array.isArray(api.specifications) && api.specifications.length > 0) {
    const first = api.specifications[0];
    if (first && typeof first === "object" && "columns" in first && "rows" in first) {
      specs = first as SpecTable;
    }
  }

  // Build tabs from description_html and specs
  const tabs: ProductTab[] = [];
  if (api.description_html) {
    tabs.push({
      title: "Açıklama",
      id: "aciklama",
      html: api.description_html,
    });
  }
  if (specs) {
    tabs.push({
      title: "Teknik Özellikler",
      id: "ozellikler",
      specs,
    });
  }
  if (tabs.length === 0) {
    tabs.push({
      title: "Detaylar",
      id: "detaylar",
      html: api.description_html || api.short_description || "",
    });
  }

  return {
    id: api.id,
    slug: api.slug,
    aliases: api.aliases ?? [],
    brand: brandName,
    brandSlug,
    categories: api.categories.map((c) => c.slug),
    images,
    videos: api.video_ids ?? [],
    name: api.title,
    shortDescription: api.short_description ?? "",
    descriptionHtml: api.description_html ?? "",
    specs,
    tabs,
    seoDescription: api.seo?.meta_description ?? "",
    fallbackFrom: api.translation_locales.length > 0 ? (api.translation_locales[0] as Locale) : undefined,
    translations: api.translation_locales as Locale[],
  };
}

/* ------------------------------------------------------------------ *
 * In-memory caches for cross-referencing (built per request)
 * ------------------------------------------------------------------ */
let categoriesCache: Category[] | null = null;
let categoriesBySlugCache: Map<string, Category> | null = null;
let brandsCache: Brand[] | null = null;
let brandsBySlugCache: Map<string, Brand> | null = null;
let productsByLocaleCache: Record<Locale, Product[]> | null = null;

async function ensureCategoriesLoaded(): Promise<Category[]> {
  if (categoriesCache) return categoriesCache;
  const apiCategories = await fetchCategories();

  // Build category map
  const catMap = new Map<string, Category>();
  const categories: Category[] = apiCategories.map((api) => {
    const cat = mapCategory(api);
    catMap.set(cat.slug, cat);
    return cat;
  });

  // Resolve parent relationships
  for (const api of apiCategories) {
    const cat = catMap.get(api.slug);
    if (cat && api.parent_id) {
      const parent = apiCategories.find((p) => p.id === api.parent_id);
      if (parent) {
        cat.parent = parent.slug;
      }
    }
  }

  // Resolve brand from products (fallback)
  // We'll enrich with brand info later when products are loaded

  categoriesCache = categories;
  categoriesBySlugCache = catMap;
  return categories;
}

async function ensureBrandsLoaded(): Promise<Brand[]> {
  if (brandsCache) return brandsCache;
  const apiBrands = await fetchBrands();
  const brands = apiBrands.map(mapBrand);
  brandsCache = brands;
  brandsBySlugCache = new Map(brands.map((b) => [b.slug, b]));
  return brands;
}

async function ensureProductsLoaded(locale: Locale): Promise<Product[]> {
  if (productsByLocaleCache?.[locale]) return productsByLocaleCache[locale]!;

  const apiProducts = await fetchProducts(locale);
  const products = apiProducts.map(mapProduct);

  if (!productsByLocaleCache) productsByLocaleCache = { tr: [], en: [] };
  productsByLocaleCache[locale] = products;
  return products;
}

/* ------------------------------------------------------------------ *
 * Exported query functions (async, matching existing signatures)
 * ------------------------------------------------------------------ */
export async function getCategories(): Promise<Category[]> {
  return await ensureCategoriesLoaded();
}

export async function getCategory(slug: string): Promise<Category | undefined> {
  const categories = await ensureCategoriesLoaded();
  const cat = categories.find((c) => c.slug === slug);
  if (cat) return cat;
  return undefined;
}

export async function getChildCategories(parentSlug: string): Promise<Category[]> {
  const categories = await ensureCategoriesLoaded();
  return categories.filter((category) => category.parent === parentSlug);
}

export async function getRootCategories(): Promise<Category[]> {
  const categories = await ensureCategoriesLoaded();
  return categories.filter((category) => category.parent === null);
}

export async function getCategoryPath(slug: string): Promise<Category[]> {
  const path: Category[] = [];
  let current = await getCategory(slug);
  while (current) {
    path.unshift(current);
    current = current.parent ? await getCategory(current.parent) : undefined;
  }
  return path;
}

export async function getBrands(): Promise<Brand[]> {
  return await ensureBrandsLoaded();
}

export async function getBrand(slug: string): Promise<Brand | undefined> {
  const brands = await ensureBrandsLoaded();
  return brands.find((b) => b.slug === slug);
}

export async function getProducts(locale: Locale): Promise<Product[]> {
  return await ensureProductsLoaded(locale);
}

export async function getProduct(slug: string, locale: Locale): Promise<Product | undefined> {
  const products = await getProducts(locale);
  return products.find((product) => product.slug === slug);
}

export async function getProductSiblings(product: Product, locale: Locale): Promise<Product[]> {
  const products = await getProducts(locale);
  return products.filter(
    (candidate) =>
      candidate.id === product.id ||
      candidate.translations.some((translation) =>
        product.translations.includes(translation),
      ),
  );
}

export async function getProductsByCategory(
  categorySlug: string,
  locale: Locale,
): Promise<Product[]> {
  const products = await getProducts(locale);
  return products.filter((product) =>
    product.categories.some((slug) => slug === categorySlug),
  );
}

export async function getDirectProductsByCategory(
  categorySlug: string,
  locale: Locale,
): Promise<Product[]> {
  const products = await getProducts(locale);
  return products.filter((product) => product.categories.includes(categorySlug));
}

export async function searchProducts(query: string, locale: Locale): Promise<Product[]> {
  const needle = query.trim().toLocaleLowerCase("tr-TR");
  if (!needle) return [];
  const products = await getProducts(locale);
  return products.filter((product) => {
    const haystack = [
      product.name,
      product.shortDescription,
      product.brand,
      ...product.categories,
    ]
      .join(" ")
      .toLocaleLowerCase("tr-TR");
    return haystack.includes(needle);
  });
}

export async function getRelatedProducts(
  product: Product,
  locale: Locale,
  limit = 4,
): Promise<Product[]> {
  const products = await getProducts(locale);
  const scores = products
    .filter((candidate) => candidate.id !== product.id)
    .map((candidate) => ({
      candidate,
      score: candidate.categories.filter((slug) =>
        product.categories.includes(slug),
      ).length,
    }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.candidate.id - b.candidate.id,
    );
  return scores.slice(0, limit).map((entry) => entry.candidate);
}

export async function getCategoriesByBrand(brandSlug: string): Promise<Category[]> {
  const brand = await getBrand(brandSlug);
  if (!brand) return [];
  const categories = await getCategories();
  return categories.filter((category) => category.brand === brand.names.tr);
}

export async function countProductsByBrand(brandSlug: string, locale: Locale): Promise<number> {
  const brand = await getBrand(brandSlug);
  if (!brand) return 0;
  const products = await getProducts(locale);
  return products.filter(
    (product) => product.brand === brand.names.tr,
  ).length;
}

export async function getCategoryImage(
  category: Category,
  locale: Locale,
): Promise<string | null> {
  if (category.image) return category.image;
  // API görseli yoksa statik slug bazlı görsele düş (örn. emniyetli-bicaklar.jpg)
  return `/assets/img/products/${category.slug}.jpg`;
}