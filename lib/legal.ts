import { getSitePage, type SitePageContent } from "@/lib/site-content";
import type { Locale } from "@/lib/i18n/routing";

export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

export type LegalDocument = {
  title: string;
  intro: string;
  sections: LegalSection[];
};

export type LegalSlug = "kvkk" | "gizlilik" | "kullanim-sartlari" | "cerez-politikasi";

export const legalSlugs: LegalSlug[] = [
  "kvkk",
  "gizlilik",
  "kullanim-sartlari",
  "cerez-politikasi",
];

/**
 * Yasal sayfa içeriği backend `/api/v1/pages/{slug}` üzerinden gelir.
 * `custom_fields` içinde `intro` ve `sections` (heading + paragraphs) tutulur;
 * `content_html` ana gövde olarak render edilir.
 */
function toDocument(page: SitePageContent): LegalDocument {
  const cf = page.customFields ?? {};
  const sections = Array.isArray(cf.sections)
    ? (cf.sections as LegalSection[])
    : [];
  return {
    title: page.title,
    intro: typeof cf.intro === "string" ? cf.intro : "",
    sections,
  };
}

const FALLBACK_UPDATED_AT: Record<Locale, string> = {
  tr: "25.11.2026",
  en: "25.11.2026",
};

const FALLBACK_DOCUMENTS: Record<LegalSlug, Record<Locale, LegalDocument>> = {
  gizlilik: {
    tr: {
      title: "Gizlilik Politikası",
      intro: "Bu Gizlilik Politikası, mirais.com.tr üzerinden toplanan kişisel verilerin işlenmesini açıklar.",
      sections: [
        { heading: "Veri Sorumlusu", paragraphs: ["Mira (mirais.com.tr) 6698 sayılı KVKK kapsamında veri sorumlusudur. İletişim: bilgi@mirais.com.tr, +90 216 684 05 75."] },
        { heading: "Toplanan Veriler", paragraphs: ["İsim, e-posta, telefon, şirket bilgileri; site kullanım verileri (IP, tarayıcı, çerezler)."] },
        { heading: "KVKK Kapsamındaki Haklarınız", paragraphs: ["Verilerinize erişim, düzeltme, silme, işlemeyi kısıtlama ve itiraz haklarınız bulunmaktadır. Başvuru: bilgi@mirais.com.tr."] },
        { heading: "Çerezler", paragraphs: ["Site deneyimini iyileştirmek için çerezler kullanılır. Detaylar için Çerez Politikası sayfasına bakınız."] },
        { heading: "İletişim", paragraphs: ["Sorularınız için bilgi@mirais.com.tr adresine yazabilirsiniz."] },
      ],
    },
    en: {
      title: "Privacy Policy",
      intro: "This Privacy Policy explains how personal data collected via mirais.com.tr is processed.",
      sections: [
        { heading: "Data Controller", paragraphs: ["Mira (mirais.com.tr) is the data controller under Law No. 6698. Contact: bilgi@mirais.com.tr, +90 216 684 05 75."] },
        { heading: "Collected Data", paragraphs: ["Name, email, phone, company info; site usage data (IP, browser, cookies)."] },
        { heading: "Your Rights (KVKK)", paragraphs: ["You have rights to access, rectify, erase, restrict and object to processing. Apply: bilgi@mirais.com.tr."] },
        { heading: "Cookies", paragraphs: ["Cookies are used to improve site experience. See Cookie Policy page for details."] },
        { heading: "Contact", paragraphs: ["For questions, email bilgi@mirais.com.tr."] },
      ],
    },
  },
  kvkk: { tr: { title: "KVKK", intro: "", sections: [] }, en: { title: "KVKK", intro: "", sections: [] } },
  "kullanim-sartlari": { tr: { title: "Kullanım Şartları", intro: "", sections: [] }, en: { title: "Terms of Use", intro: "", sections: [] } },
  "cerez-politikasi": { tr: { title: "Çerez Politikası", intro: "", sections: [] }, en: { title: "Cookie Policy", intro: "", sections: [] } },
};

export async function getLegalUpdatedAt(locale: Locale): Promise<string> {
  const page = await getSitePage("kvkk", locale);
  const cf = page?.customFields ?? {};
  const fromBackend = typeof cf.updated_at === "string" ? cf.updated_at : "";
  return fromBackend || FALLBACK_UPDATED_AT[locale] || "";
}

export async function getLegalDocument(
  slug: LegalSlug,
  locale: Locale,
): Promise<LegalDocument | undefined> {
  const page = await getSitePage(slug, locale);
  const doc = page ? toDocument(page) : undefined;
  if (doc && doc.sections.length > 0) return doc;
  // Backend'de custom_fields boş geldiğinde statik fallback.
  return FALLBACK_DOCUMENTS[slug]?.[locale];
}
