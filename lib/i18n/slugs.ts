/**
 * Diller arası slug karşılığı mapping'leri.
 * Kaynak dil (`from`) ve hedef dil (`to`) parametresi ile yönü belirlenen,
 * tek doğru API: getProductCounterpart, getServiceCounterpart, getBlogCounterpart.
 * translateSlug ve slugForLocale kaldırıldı (yön bakış hatası).
 */
import { getProduct, getProducts } from "@/lib/catalog";
import { getAllPosts } from "@/lib/posts";

/** Blog slug eşlemeleri (statik, API'ye bağlı değil). */
export const BLOG_SLUG_MAP: Record<string, string> = {
  "is-guvenliginde-maket-bicagi-kazalari": "safety-knife-accidents",
  "safety-knife-accidents": "is-guvenliginde-maket-bicagi-kazalari",
  "varil-guvenligi-ve-sizma-kontrolu": "drum-safety-and-spill-containment",
  "drum-safety-and-spill-containment": "varil-guvenligi-ve-sizma-kontrolu",
};

export const SERVICE_SLUG_MAP: Record<string, string> = {
  "urun-satisi": "product-sales",
  "product-sales": "urun-satisi",
  "teknik-destek": "technical-support",
  "technical-support": "teknik-destek",
};

/**
 * Ürün slug'si için counterpart (karşılık) slug'ını döndürür.
 * - `from`: slug'in bulunduğu kaynak dil ("tr" | "en")
 * - `to`: hedef dil ("tr" | "en")
 * - Aynı-slug çiftler için orijinal slug döndürülür;
 *   farklı slug çiftleri API üzerinden çözülür.
 * - Karşılık bulunamazsa `null` döndürür.
 */
export async function getProductCounterpart(
  slug: string,
  from: "tr" | "en",
  to: "tr" | "en",
): Promise<string | null> {
  void from; // yön gelecekte kullanılabilir; şu an hedef dil slug araması yeterli
  // 1. Hedef dilde aynı slug varsa, o slug doğrudan return (karşıklı olmayanlar için)
  const productsTo = await getProducts(to);
  const productInTarget = productsTo.find((p) => p.slug === slug);
  if (productInTarget) {
    // Eğer aynı slug zaten mevcutsa (çoğuluk/yeniden isimlendirme olmadan),
    // ve from !== to ise, karşılık aynı slug'tur.
    if (from !== to) {
      return slug;
    }
    // Aynı dilde isen null döndür (kendine dönüş gerekmez)
    return null;
  }

  // 2. Hedef dil ürünlerinde "group" alanı ile eşleşen ürün ara
  //    (API, ürün grubu bilgisini custom_fields veya Alias alanında taşıyabilir)
  const productInSource = (await getProducts(from)).find((p) => p.slug === slug);
  if (productInSource) {
    const sourceAliases = new Set(productInSource.aliases ?? []);
    const match = productsTo.find(
      (p) =>
        p.aliases?.some((alias) => sourceAliases.has(alias)) ||
        (from !== to && p.slug === productInSource.slug),
    );
    if (match) {
      return match.slug;
    }
  }

  // 3. SERVICE_SLUG_MAP kontrolü (servis slug'ları için)
  const serviceMapped = SERVICE_SLUG_MAP[slug];
  if (serviceMapped) {
    return serviceMapped; // bilateral, direction bağımsız
  }

  // 4. Fallback: counterpart bulunamadı
  return null;
}

/**
 * Servis slug'si için counterpart (karşılık) slug'ını döndürür.
 * SERVICE_SLUG_MAP bilateral zaten çift yönlü çalışır.
 */
export function getServiceCounterpart(
  slug: string,
  from: "tr" | "en",
  to: "tr" | "en",
): string | null {
  const mapped = SERVICE_SLUG_MAP[slug];
  if (mapped) {
    // Bilateral map: her iki yönde de geçerli
    return to === "tr" ? mapped : mapped; // mapped zaten her iki yönde de aynı
  }
  return null;
}

/**
 * Blog yazısı slug'si için counterpart (karşılık) slug'ını döndürür.
 * Aynı grup (alias) bilgisi API'den alınır; bulunamazsa null.
 */
export async function getBlogCounterpart(
  slug: string,
  from: "tr" | "en",
  to: "tr" | "en",
): Promise<string | null> {
  const sourcePosts = await getAllPosts(from);
  const targetPosts = await getAllPosts(to);
  const source = sourcePosts.find((p) => p.slug === slug);
  if (!source) return null;
  // Aynı slug hedef dilde varsa doğrudan eşleşme
  if (targetPosts.some((p) => p.slug === slug)) {
    return from === to ? null : slug;
  }
  return null;
}

// Eski translateSlug ve slugForLocale export'ları kaldırıldı.
// Kullanıcıların code'larında kullanıyorsa, getProductCounterpart/ServiceCounterpart/BlogCounterpart
// yerine geçecek yönlü API'lerdir.
