/**
 * Hizmetler içeriği — canlı mirais.com.tr/hizmetler bölümünden temin edildi
 * (eski `mirais/data/content.ts` services dizisi, TR/EN).
 *
 * Kaynak: mirais/data/content.ts → `export const services: Service[]` (satır 467)
 * ve EN karşılığı (satır ~140-200, `servicesEn` bloğu).
 */

export type ServiceItem = {
  slug: string;
  title: string;
  description: string;
  overviewText: string;
  image: string;
  alt: string;
  benefits: string[];
  benefitsParagraph: string;
  metaDescription: string;
  benefitsWithIcons: { title: string; body: string }[];
  processSteps: { title: string; body: string }[];
  brands: { name: string; logo: string }[];
};

const SERVICES_TR: ServiceItem[] = [
  {
    slug: "urun-satisi",
    title: "ÜRÜN SATIŞI",
    description:
      "Martor, Justrite ve Röetzmeier markalarıyla OHS ürün kataloğu ve ürün satış hizmeti.",
    overviewText:
      "Martor, Justrite ve Röetzmeier markalarının güvenlik çözümleriyle işyerinizdeki iş güvencesini artırın. Katalogumuzda binlerce ürün; kişisel koruyucu ekipmanlar, düşmeye karşı koruma sistemleri, elektriksel güvenlik cihazları ve kimyasal depolama çözümleri yer almaktadır. İş ihtiyaçlarınız ve proje gerekliliklerinize göre doğru ekipmanı seçerek İSG düzenlemelerine uyum sağlayabilir, daha güvenli bir çalışma ortamı oluşturabilirsiniz. Detaylı katalog incelemesi veya proje bazlı ihtiyaçlarınız için uzman ekibimizle iletişime geçebilirsiniz.",
    image: "/assets/img/services/toz-boya-1.jpg",
    alt: "Ürün satışı hizmeti",
    benefits: ["Kalite Garanti Ürünler", "Teknik Destek Mevcut", "Kapasiteli Teslimat Hizmeti"],
    benefitsParagraph:
      "Martor, Justrite ve Röetzmeier markalarının standartlarına uygun kalite kontrolünden geçen ürünlerle kalite garantili ürünler sunuyoruz. Teknik ekibimiz her adımda teknik destek ve danışmanlık sağlar; projeleriniz güvenli şekilde yönetilir. Large ölçekli teslimat hizmetiyle projeleriniz zamanında tamamlanır.",
    metaDescription:
      "Mira ürün satış hizmeti - Martor, Justrite ve Röetzmeier markalarının güvenlik çözümleriyle çalışan güvenliğini artırın. Katalogda binlerce ürün.",
    benefitsWithIcons: [
      { title: "Kalite Garanti Ürünler", body: "Martor, Justrite ve Röetzmeier standartlarına uygun kalite kontrolünden passato." },
      { title: "Teknik Destek Mevcut", body: "Projeniz boyunca teknik destek ve danışmanlık hizmetleri." },
      { title: "Kapasiteli Teslimat Hizmeti", body: "Projeleriniz large ölçekli teslimat hizmetiyle zamanında tamamlanır." },
    ],
    processSteps: [
      { title: "Ürün Seçimi", body: "İş ihtiyaçlarınız için en uygun ürünleri belirleyin." },
      { title: "Sipariş Verme", body: "Gerekli ekipmanları sipariş edin." },
      { title: "Teslimat", body: "Ürünleriniz zamanında teslim edilir." },
    ],
    brands: [
      { name: "Martor", logo: "/assets/img/brands/martor.png" },
      { name: "Justrite", logo: "/assets/img/brands/justrite.png" },
      { name: "Röetzmeier", logo: "/assets/img/brands/roetzmeier.png" },
    ],
  },
  {
    slug: "teknik-destek",
    title: "TEKNİK DESTEK",
    description:
      "Ürün kurulumu, bakımı ve arıza giderme konularında uzman ekibimizle teknik destek.",
    overviewText:
      "Ürünlerinizin kurulumu, bakımı ve teknik sorunları için uzman ekibimiz TBB standartlarına uygun süreç tespiti ve risk analizi ile ürün seçimi ve kurulum süreçlerini optimize eder. Teknik destek, seçilen prosesin uygunluğunu ve güvenliğini sağlamak üzere kullanılır.",
    image: "/assets/img/services/profil-ebatlama.jpg",
    alt: "Teknik destek hizmeti",
    benefits: ["Proses Uyumu", "Risk Azaltma", "Süreç Destekli Kurulum"],
    benefitsParagraph:
      "Ürün seçimi ve kurulum süreci TBB standartlarına uygun planlanır ve uygulanır. Proses analizleriyle riskler azaltılır, operasyonel verimlilik artırılır. Teknik destek, seçilen prosesin güvenliğini ve verimliliğini sağlar.",
    metaDescription:
      "Mira teknik destek hizmeti - Ürün kurulumu, bakımı ve arıza giderme ile TBB standartlarına uygun teknik destek.",
    benefitsWithIcons: [
      { title: "Proses Uyumu", body: "TBB standartlarına uygun süreç tespiti ve risk analizi." },
      { title: "Risk Azaltma", body: "Süreç analizleriyle potansiyel riskler önlenir." },
      { title: "Süreç Destekli Kurulum", body: "Teknik ekip, seçilen proses boyunca kurulum ve destek sağlar." },
    ],
    processSteps: [
      { title: "Proses Seçimi", body: "İş ihtiyaçlarına uygun proses seçimi." },
      { title: "Sipariş", body: "Gerekli ekipmanlar sipariş edilir." },
      { title: "Teslimat ve Kurulum", body: "Ürünler zamanında teslim edilir ve kurulumu yapılır." },
    ],
    brands: [
      { name: "Martor", logo: "/assets/img/brands/martor.png" },
      { name: "Justrite", logo: "/assets/img/brands/justrite.png" },
      { name: "Röetzmeier", logo: "/assets/img/brands/roetzmeier.png" },
    ],
  },
];

const SERVICES_EN: ServiceItem[] = [
  {
    slug: "product-sales",
    title: "PRODUCT SALES",
    description:
      "OHS product catalogue and product sales with Martor, Justrite and Röetzmeier brands.",
    overviewText:
      "Increase workplace safety with the safety solutions of Martor, Justrite and Röetzmeier. Our catalogue includes thousands of products: personal protective equipment, fall protection systems, electrical safety devices and chemical storage solutions. By choosing the right equipment for your needs and project requirements, you can comply with OHS regulations and create a safer working environment.",
    image: "/assets/img/services/toz-boya-1.jpg",
    alt: "Product sales service",
    benefits: ["Quality Guaranteed Products", "Technical Support Available", "Capacious Delivery Service"],
    benefitsParagraph:
      "We offer quality-guaranteed products that have passed quality control in line with Martor, Justrite and Röetzmeier standards. Our technical team provides support and consultancy at every step. Large-scale delivery service ensures your projects are completed on time.",
    metaDescription:
      "Mira product sales service - increase employee safety with Martor, Justrite and Röetzmeier safety solutions. Thousands of products in catalogue.",
    benefitsWithIcons: [
      { title: "Quality Guaranteed Products", body: "Quality controlled in line with Martor, Justrite and Röetzmeier standards." },
      { title: "Technical Support Available", body: "Technical support and consultancy throughout your project." },
      { title: "Capacious Delivery Service", body: "Your projects completed on time with large-scale delivery service." },
    ],
    processSteps: [
      { title: "Product Selection", body: "Choose the most suitable products for your needs." },
      { title: "Order Placement", body: "Order the required equipment." },
      { title: "Delivery", body: "Your products are delivered on time." },
    ],
    brands: [
      { name: "Martor", logo: "/assets/img/brands/martor.png" },
      { name: "Justrite", logo: "/assets/img/brands/justrite.png" },
      { name: "Röetzmeier", logo: "/assets/img/brands/roetzmeier.png" },
    ],
  },
  {
    slug: "technical-support",
    title: "TECHNICAL SUPPORT",
    description:
      "Product installation, maintenance and fault resolution with our expert team.",
    overviewText:
      "For installation, maintenance and technical issues of your products, our expert team optimises product selection and installation processes with TBB-compliant process detection and risk analysis. Technical support is used to ensure the suitability and safety of the selected process.",
    image: "/assets/img/services/profil-ebatlama.jpg",
    alt: "Technical support service",
    benefits: ["Process Compliance", "Risk Reduction", "Process-Supported Installation"],
    benefitsParagraph:
      "Product selection and installation are planned and executed in line with TBB standards. Risks are reduced through process analysis and operational efficiency is increased.",
    metaDescription:
      "Mira technical support service - product installation, maintenance and fault resolution with TBB-compliant technical services.",
    benefitsWithIcons: [
      { title: "Process Compliance", body: "TBB-compliant process detection and risk analysis." },
      { title: "Risk Reduction", body: "Potential risks prevented through process analysis." },
      { title: "Process-Supported Installation", body: "Technical team provides installation and support throughout the selected process." },
    ],
    processSteps: [
      { title: "Process Selection", body: "Process selection suited to business needs." },
      { title: "Order Placement", body: "Required equipment is ordered." },
      { title: "Delivery & Setup", body: "Products delivered on time and installed." },
    ],
    brands: [
      { name: "Martor", logo: "/assets/img/brands/martor.png" },
      { name: "Justrite", logo: "/assets/img/brands/justrite.png" },
      { name: "Röetzmeier", logo: "/assets/img/brands/roetzmeier.png" },
    ],
  },
];

export function getServices(locale: "tr" | "en"): ServiceItem[] {
  return locale === "en" ? SERVICES_EN : SERVICES_TR;
}

export function getService(slug: string, locale: "tr" | "en"): ServiceItem | undefined {
  return getServices(locale).find((s) => s.slug === slug);
}
