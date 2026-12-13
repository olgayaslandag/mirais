/**
 * Blog yazıları: `/api/v1/posts` uç noktasından çekilir.
 *
 * Eski `lib/mdx.ts` (content/blog MDX dosyaları) yerine kullanılır.
 * API `PostResource` JSON alanlarını döndürür; bu katman bunları
 * bileşenlerin beklediği `BlogPost` biçimine indirger.
 */
import { apiGet } from "@/lib/api/server";
import type { ApiListResponse, ApiSingleResponse, Post, Media } from "@/lib/api/types";
import type { Locale } from "@/lib/i18n/routing";

export type BlogFrontmatter = {
  title: string;
  description: string;
  date: string;
  cover?: string;
  tags?: string[];
  author?: string;
};

export type BlogPost = {
  slug: string;
  frontmatter: BlogFrontmatter;
  /** HTML render edilmiş içerik (backend `content_html`) */
  content: string;
};

function mapPost(api: Post): BlogPost {
  return {
    slug: api.slug,
    frontmatter: {
      title: api.title,
      description: api.excerpt ?? "",
      date: api.published_at ?? api.created_at ?? "",
      cover: api.featured_image?.url ?? undefined,
      tags: api.tags?.map((t) => t.name) ?? undefined,
      author: api.author?.name ?? undefined,
    },
    content: api.content_html ?? "",
  };
}

/** Yayınlanmış tüm yazılar (istenen dilde). Backend kapalıysa boş döner. */
export async function getAllPosts(locale: Locale): Promise<BlogPost[]> {
  try {
    const response = await apiGet<ApiListResponse<Post>>("/posts", {
      query: { locale, per_page: 100, status: "published" },
    });
    return (response.data ?? [])
      .map(mapPost)
      .sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date));
  } catch {
    return [];
  }
}

/** Tek yazı (slug + dil). */
export async function getPost(slug: string, locale: Locale): Promise<BlogPost | null> {
  try {
    const response = await apiGet<ApiSingleResponse<Post>>(`/posts/${slug}`, {
      query: { locale },
    });
    return response.data ? mapPost(response.data) : null;
  } catch {
    return null;
  }
}

/** Tüm yazı slug'ları (sitemap için). */
export async function getPostSlugs(locale: Locale): Promise<string[]> {
  const posts = await getAllPosts(locale);
  return posts.map((p) => p.slug);
}

/** Tarihi dile göre biçimlendirir */
export function formatDate(date: string, locale: Locale): string {
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return date;
  return new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(value);
}
