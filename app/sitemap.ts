import type { MetadataRoute } from "next";
import { getPathname } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";
import {
  getBrands,
  getCategories,
  getChildCategories,
  getProducts,
  getRootCategories,
} from "@/lib/catalog";
import { getAllPosts, getPostSlugs } from "@/lib/posts";
import { siteUrl } from "@/lib/seo";

const LAST_MODIFIED = new Date("2026-10-27T00:00:00.000Z");

function entry(
  pathname: string,
  params: Record<string, string> = {},
): MetadataRoute.Sitemap[number] {
  const href = { pathname, params } as never;
  const tr = getPathname({ locale: "tr", href });
  const en = getPathname({ locale: "en", href });
  return {
    url: `${siteUrl}${tr}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.7,
    alternates: {
      languages: {
        tr,
        en,
        "x-default": tr,
      },
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Statik sayfalar
  for (const pathname of [
    "/",
    "/kurumsal",
    "/markalar",
    "/urunler",
    "/hizmetler",
    "/blog",
    "/kariyer",
    "/iletisim",
    "/kvkk",
    "/gizlilik",
    "/kullanim-sartlari",
    "/cerez-politikasi",
  ]) {
    entries.push(entry(pathname));
  }

  // Kategoriler (üst + alt)
  const rootCategories = await getRootCategories();
  for (const category of rootCategories) {
    entries.push(
      entry("/urunler/[category]", { category: category.slug }),
    );
    const children = await getChildCategories(category.slug);
    for (const child of children) {
      entries.push(
        entry("/urunler/[category]/[subcategory]", {
          category: category.slug,
          subcategory: child.slug,
        }),
      );
    }
  }

  // Markalar
  const brands = await getBrands();
  for (const brand of brands) {
    entries.push(entry("/markalar/[brand]", { brand: brand.slug }));
  }

  // Ürünler - her locale için kendi slug'siyle
  for (const locale of routing.locales as ["tr", "en"]) {
    const products = await getProducts(locale);
    for (const product of products) {
      // Duplicate *-2 slug'ları atla
      if (product.slug.endsWith("-2")) continue;
      const href = { pathname: "/urun/[slug]", params: { slug: product.slug } } as never;
      const tr = getPathname({ locale: "tr", href });
      const en = getPathname({ locale: "en", href });
      entries.push({
        url: `${locale === "tr" ? tr : en}`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: {
            tr,
            en,
            "x-default": tr,
          },
        },
      });
    }
  }

  // Blog yazıları - eşleşmemiş yazılar tek locale girişi
  for (const locale of routing.locales as ["tr", "en"]) {
    const slugs = await getPostSlugs(locale);
    for (const slug of slugs) {
      const href = { pathname: "/blog/[slug]", params: { slug } } as never;
      const tr = getPathname({ locale: "tr", href });
      const en = getPathname({ locale: "en", href });
      entries.push({
        url: `${locale === "tr" ? tr : en}`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: {
          languages: {
            tr,
            en,
            "x-default": tr,
          },
        },
      });
    }
  }

  return entries;
}