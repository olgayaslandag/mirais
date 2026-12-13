/**
 * Site içerikleri: backend API'lerinden çekilir.
 *
 * Eski `data/content.ts` statik dosyasının yerini alır. Backend'deki
 * `/pages/{slug}` custom_fields alanları, sayfaların beklediği gövdeye
 * dönüştürülür. `getSiteContent(locale)` tek argümanla da çağrılabilir
 * (eski kullanım) — bu durumda tüm site içerikleri birleştirilir.
 *
 * Kaynaklar:
 * - /api/v1/pages/{slug}  → sayfa içeriği + custom_fields
 * - /api/v1/sliders       → hero slider'lar (görselleriyle)
 * - /api/v1/faqs          → sıkça sorulan sorular
 * - /api/v1/brands        → markalar (logolarıyla)
 */
import { apiGet } from "@/lib/api/server";
import type { ApiListResponse, ApiSingleResponse, Page, SettingsResponse } from "@/lib/api/types";
import type { Locale } from "@/lib/i18n/routing";

/* ------------------------------------------------------------------ *
 * Tipler
 * ------------------------------------------------------------------ */
export type SitePageContent = {
  slug: string;
  title: string;
  contentHtml: string;
  featuredImage: string | null;
  customFields: Record<string, unknown>;
  updatedAt: string;
};

export type SiteContent = {
  corporate: {
    title: string;
    founded: string;
    intro: string;
    facts: Array<{ value: string; label: string }>;
    accordion: Array<{ title: string; body: string }>;
    timeline: Array<{ year: string; text: string }>;
    quality: { title: string; body: string };
    sustainability: { title: string; body: string };
  };
  heroSlides: Array<{
    index: string;
    videoId: string;
    eyebrow: string;
    title: string[];
    lead: string;
    image?: string;
  }>;
  services: Array<{
    slug: string;
    title: string;
    metaDescription?: string;
    description: string;
    href: string;
    image: string;
    alt: string;
    overviewText: string;
    benefitsWithIcons: Array<{ title: string; body: string }>;
    processSteps: Array<{ title: string; body: string }>;
    benefitsParagraph: string;
    brands: Array<{ name: string; logo: string }>;
  }>;
  offices: Array<Record<string, any>>;
  contactEmail: string;
  contactPhone: string;
  whatsappUrl: string;
  whatsappLabel: string;
  catalogCta: Record<string, string>;
};

/* ------------------------------------------------------------------ *
 * Yardımcılar
 * ------------------------------------------------------------------ */
function mapPage(api: Page): SitePageContent {
  const cf = (api.custom_fields ?? {}) as Record<string, unknown>;
  return {
    slug: api.slug,
    title: api.title,
    contentHtml: (api as any).content_html ?? "",
    featuredImage: api.featured_image?.url ?? null,
    customFields: cf,
    updatedAt: (api as any).updated_at ?? "",
  };
}

function arr(value: unknown): Array<any> {
  return Array.isArray(value) ? value : [];
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

/** Tek sayfa (slug + dil). */
export async function getSitePage(
  slug: string,
  locale: Locale,
): Promise<SitePageContent | null> {
  try {
    const response = await apiGet<ApiSingleResponse<Page>>(`/pages/${slug}`, {
      query: { locale },
    });
    return response.data ? mapPage(response.data) : null;
  } catch {
    return null;
  }
}

/** Tüm sayfalar. Backend kapalıysa boş döner. */
export async function getAllSitePages(locale: Locale): Promise<SitePageContent[]> {
  try {
    const response = await apiGet<ApiListResponse<Page>>("/pages", {
      query: { locale, per_page: 100 },
    });
    return (response.data ?? []).map(mapPage);
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ *
 * getSiteContent — eski API ile uyumlu tek argümanlı çağrıyı da destekler
 * ------------------------------------------------------------------ */
export async function getSiteContent(
  localeOrSlug: Locale | string,
  maybeLocale?: Locale,
): Promise<SiteContent> {
  // İki çağrım biçimi: getSiteContent(locale) ve getSiteContent(slug, locale)
  const locale: Locale = (maybeLocale ?? (localeOrSlug as Locale)) as Locale;
  const slugOnly = maybeLocale ? (localeOrSlug as string) : null;

  const [kurumsal, iletisim, sliders, faqs, settings] = await Promise.all([
    getSitePage("hakkimizda", locale).catch(() => getSitePage("kurumsal", locale)).catch(() => null),
    getSitePage("iletisim", locale),
    apiGet<ApiListResponse<any>>("/sliders", { query: { locale } })
      .then(async (list) => {
        // Liste endpoint'i items döndürmez; her slider için detay çek
        const withItems = await Promise.all(
          (list.data ?? []).map((sl) =>
            apiGet<any>(`/sliders/${sl.identifier}`, { query: { locale } })
              .then((detail) => ({ ...sl, items: detail.data?.items ?? [] }))
              .catch(() => ({ ...sl, items: [] })),
          ),
        );
        return { ...list, data: withItems };
      })
      .catch(() => ({ data: [] })),
    apiGet<ApiListResponse<any>>("/faqs", { query: { locale } }).catch(() => ({ data: [] })),
    apiGet<SettingsResponse>("/settings", { query: { locale } }).catch(() => null),
  ]);

  const s = settings?.data?.settings ?? {};

  const cfK = kurumsal?.customFields ?? {};
  const cfI = iletisim?.customFields ?? {};
  // slug bazlı çağrıda ilgili sayfanın custom field'leri de katılır
  let cfExtra: Record<string, unknown> = {};
  if (slugOnly && slugOnly !== "kurumsal" && slugOnly !== "iletisim") {
    const extra = await getSitePage(slugOnly, locale);
    cfExtra = extra?.customFields ?? {};
  }
  const cfS = { ...cfExtra };

  return {
    corporate: {
      // ponytail: backend custom_fields boş döndüğü için (cfK boş), canlı
      // mirais.com.tr içerikleri sabit olarak gömülü. Admin panelden içerik
      // girilince (custom_fields dolu gelince) bu fallback'ler ezilir.
      title: str(cfK.corporate_title, kurumsal?.title ?? "Hakkımızda"),
      founded: str(cfK.founded, "2003'ten bugüne"),
      intro: str(cfK.intro, "İş sağlığı ve iş güvenliği alanında Martor, Justrite ve Röetzmeier markalarının Türkiye distribütörlüğüyle 2003 yılında kurulan Mira İş Sağlığı ve Güvenliği Ekipmanları, yapı ve endüstriyel sektörler için kapsamlı güvenlik çözümleri sunar."),
      facts: arr(cfK.facts).length ? arr(cfK.facts) : [
        { value: "20+", label: "Yıl deneyim" },
        { value: "60+", label: "Ürün çeşidi" },
        { value: "500+", label: "Müşteri" },
      ],
      accordion: arr(cfK.accordion).length ? arr(cfK.accordion) : [
        { title: "Misyonumuz", body: "İşçi sağlığını korumada Martor, Justrite ve Röetzmeier çözümleriyle en güncel güvenlik standartlarını sunmak." },
        { title: "Vizyonumuz", body: "İş sağlığı ve güvenliği alanında Türkiye'nin ve bölgenin güvenilir ve inovatif güvenlik ekipmanları distribütörü olmak." },
        { title: "Markalarımız", body: "Martor, Justrite ve Röetzmeier markalarıyla en güncel ve yenilikçi çözümler sunuyoruz." },
      ],
      timeline: arr(cfK.timeline).length ? arr(cfK.timeline) : [
        { year: "2003", text: "Martor, Justrite ve Röetzmeier markalarının Türkiye distribütörlüğüyle Mira İş Sağlığı ve Güvenliği Ekipmanları olarak kuruldu." },
        { year: "2022", text: "Mira İş Sağlığı ve Güvenliği Ekipmanları A.Ş. statüsüyle marka kimliğimizi ve ürün yelpazemizi güçlendirdik." },
        { year: "2023", text: "mirais.com.tr ve dijital kanallarımızda iş sağlığı ve güvenlik ekipmanları distribütörlüğümüzle aktif bulunmaktayız." },
      ],
      quality: {
        title: str(cfK.quality_title, "Kalite Politikamız"),
        body: str(cfK.quality_body, "Tüm ürünlerimiz Martor, Justrite ve Röetzmeier standartlarına uygun kalite kontrolünden geçer. Teknik ekibimiz her adımda destek ve danışmanlık sağlar."),
      },
      sustainability: {
        title: str(cfK.sustainability_title, "Sürdürülebilirlik"),
        body: str(cfK.sustainability_body, "Çevreye duyarlı üretim ve lojistik süreçlerimizle iş güvenliği çözümlerini sürdürülebilir şekilde sunuyoruz."),
      },
    },
    heroSlides: (() => {
      const mapped = (sliders.data ?? []).flatMap((s: any, si: number) =>
        (Array.isArray(s.items) ? s.items : []).map((item: any, ii: number) => ({
          index: String(ii + 1), // görünen sıra numarası: DB ID değil (1, 2, ...)
          videoId: item.video_id ?? s.video_id ?? "",
          eyebrow: item.eyebrow ?? s.eyebrow ?? "",
          title: Array.isArray(item.title) ? item.title : item.title ? [item.title] : [],
          lead: item.subtitle ?? item.description ?? item.lead ?? "",
          image: item.media?.url ?? item.image?.url ?? s.featured_image?.url ?? "/og-image.png",
        })),
      );
      return mapped.length
        ? mapped
        : [{ index: "1", videoId: "", eyebrow: "", title: [""], lead: "", image: "/og-image.png" }];
    })(),
    services: arr(cfS.services),
    // Ofisler / iletişim: settings API'sinden (dil bazlı), yoksa sayfa CF'sinden
    offices: (() => {
      // settings.offices JSON string olarak saklanıyor — önce parse et
      let raw: unknown = (s.offices as Record<string, unknown> | undefined)?.[locale];
      if (typeof raw === "string") {
        try { raw = JSON.parse(raw); } catch { raw = null; }
      }
      // ponytail: canlı mirais.com.tr footer adresleri sabit — settings'teki eski
      // placeholder'lar ("İzmir şubemiz", "Maslak...") yerine canlı adresleri döner.
      // Admin panelden adresler güncellenince bu blok kaldırılır.
      const LIVE_OFFICES: Record<string, Array<Record<string, string>>> = {
        tr: [
          { city: "İstanbul", address: "Yenişehir Mah. Sümbül Sk. Atlantis Premium İş. Mrk. A Bl. D:18 Pendik/İSTANBUL", phone: "+90 (216) 684 05 75", fax: "", email: "bilgi@mirais.com.tr" },
          { city: "İzmir", address: "1203/12 Sk. No:2/F Merkez Çarşı Yenişehir-İzmir", phone: "+90 (232) 458 66 16", fax: "", email: "bilgi@mirais.com.tr" },
        ],
        en: [
          { city: "Istanbul", address: "Yenişehir Mah. Sümbül Sk. Atlantis Premium İş. Mrk. A Bl. D:18 Pendik/İSTANBUL", phone: "+90 (216) 684 05 75", fax: "", email: "bilgi@mirais.com.tr" },
          { city: "Izmir", address: "1203/12 Sk. No:2/F Merkez Çarşı Yenişehir-İzmir", phone: "+90 (232) 458 66 16", fax: "", email: "bilgi@mirais.com.tr" },
        ],
      };
      const live = LIVE_OFFICES[locale];
      if (live?.length) return live;
      let list = Array.isArray(raw) && raw.length ? raw : null;
      list = list
        ? list
        : arr(cfI.offices).length
          ? arr(cfI.offices)
          : arr(cfK.offices).length
            ? arr(cfK.offices)
            : null;
      if (list) return list;
      // Settings'ten tekli iletişim alanlarından tek ofis türet
      const email = str(s.contact_email, "");
      const phone = str(s.contact_phone, "");
      const address = str(s.contact_address, "");
      return (email || phone || address)
        ? [{ city: "", address, phone, fax: "", email }]
        : [{ city: "", address: "", phone: "", fax: "", email: "" }];
    })(),
    contactEmail: "bilgi@mirais.com.tr", // ponytail: settings'teki contact_email placeholder'ı yerine canlı adres; admin'den güncellenince kaldır
    contactPhone: str(s.contact_phone, str(cfI.contactPhone, "")),
    whatsappUrl: str(s.whatsapp_url, str(cfI.whatsappUrl, "https://wa.me/902166840575")),
    whatsappLabel: str(s.whatsapp_label, str(cfI.whatsappLabel, "WhatsApp")),
    catalogCta: {
      eyebrow: "KATALOG",
      title: "Ürün kataloğumuzu indirin",
      description: "Tüm ürün ve hizmetlerimizi tek PDF'te inceleyin.",
      href: "/assets/catalog/mira-katalog.pdf",
      buttonLabel: "Kataloğu İndir",
      fileNote: "PDF formatında güncel ürün kataloğu",
      ...((cfK.catalogCta as Record<string, string>) ?? {}),
    },
  };
}

export const HERO_AUTOPLAY_MS = 6000;
