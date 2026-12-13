import { Download } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import type { ApiSingleResponse, Page } from "@/lib/api/types";
import type { Locale } from "@/lib/i18n/routing";

// Katalog indirme bandı: Hero sonrası koyu lacivert şerit (server component)
// İçerik backend /pages/kurumsal sayfasının custom_fields'inden (catalogCta) gelir.
export default async function CatalogBand({ locale }: { locale: Locale }) {
  let catalogCta: Record<string, string> = {
    eyebrow: "KATALOG",
    title: "Ürün kataloğumuzu indirin",
    description: "Tüm ürün ve hizmetlerimizi tek PDF'te inceleyin.",
    href: "/assets/catalog/mira-katalog.pdf",
    buttonLabel: "Kataloğu İndir",
    fileNote: "PDF formatında, güncel ürün kataloğu",
  };

  try {
    const response = await apiGet<ApiSingleResponse<Page>>("/pages/kurumsal", {
      query: { locale },
    });
    const cf = (response.data?.custom_fields ?? {}) as Record<string, unknown>;
    const apiCta = cf.catalogCta as Record<string, string> | undefined;
    if (apiCta) catalogCta = { ...catalogCta, ...apiCta };
  } catch {
    // API erişilemezse varsayılan değerlerle devam
  }

  return (
    <section
      className="catalog-band"
      id="katalog"
      aria-labelledby="catalog-title"
    >
      <div className="container">
        <div className="catalog-band__grid">
          <div className="catalog-band__content reveal" data-reveal="right">
            <p className="eyebrow">{catalogCta.eyebrow}</p>
            <h2 id="catalog-title">{catalogCta.title}</h2>
            <p className="section-desc">{catalogCta.description}</p>
          </div>
          <div className="catalog-band__action reveal" data-reveal="left">
            <a className="catalog-band__btn" href={catalogCta.href} download>
              <Download size={18} aria-hidden="true" />
              {catalogCta.buttonLabel}
            </a>
            <p className="catalog-band__note">{catalogCta.fileNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
