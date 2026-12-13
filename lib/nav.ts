import type { RouteHref } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";

export type NavLink = {
  label: string;
  href: RouteHref;
};

/** Statik ana menü — backend menü servisine bağımlı değil. */
export const NAV_LINKS: NavLink[] = [
  { label: "Kurumsal", href: "/kurumsal" },
  { label: "Markalar", href: "/markalar" },
  { label: "Ürünler", href: "/urunler" },
  { label: "Hizmetler", href: "/hizmetler" },
  { label: "Blog", href: "/blog" },
  { label: "Kariyer", href: "/kariyer" },
  { label: "İletişim", href: "/iletisim" },
];

/**
 * Menü etiketlerini dile göre başlık durumuna çevirir (örn. "ÜRÜNLER" -> "Ürünler").
 */
export function localizedNavLinks(
  locale: Locale,
  toTitleCase: (value: string, locale: string) => string,
): NavLink[] {
  return NAV_LINKS.map((link) => ({
    ...link,
    label: toTitleCase(link.label, locale),
  }));
}