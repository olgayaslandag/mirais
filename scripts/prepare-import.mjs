#!/usr/bin/env node
/**
 * Prepare import data script for Mirais application
 * Exports catalog, content, blog, legal and job data to out/ directory
 * Normalizes JSON and MDX into API-compatible formats
 *
 * Çalıştırma: node scripts/prepare-import.mjs  (frontend/ dizininden)
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import ts from 'typescript';

// Define paths
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const FRONTEND_ROOT = join(SCRIPT_DIR, '..'); // frontend/
const OUT_DIR = join(FRONTEND_ROOT, 'out');
const CATALOG_DIR = join(FRONTEND_ROOT, 'data', 'catalog');

// Create out directory if it doesn't exist
if (!existsSync(OUT_DIR)) {
  mkdirSync(OUT_DIR, { recursive: true });
  console.log(`Created out directory at: ${OUT_DIR}`);
}

// Helper function to normalize product data
function normalizeProducts(products) {
  return products.map(product => ({
    id: product.id,
    slug: product.slug,
    aliases: product.aliases,
    brand: product.brand,
    brandSlug: product.brandSlug,
    categories: product.categories,
    images: product.images,
    videos: product.videos,
    name: product.name,
    shortDescription: product.shortDescription,
    descriptionHtml: product.descriptionHtml,
    specs: product.specs,
    tabs: product.tabs,
    seoDescription: product.seoDescription,
    fallbackFrom: product.fallbackFrom,
    translations: product.translations,
  }));
}

/**
 * data/content.ts içindeki saf veri nesnesini evaluate eder.
 *
 * content.ts yalnız tip import'ları içerir; import satırları silindikten
 * sonra TypeScript transpile (types strip) ile CommonJS'e çevrilir ve
 * `getSiteContent(locale)` çalıştırılır.
 */
function loadSiteContent() {
  const contentPath = join(FRONTEND_ROOT, 'data', 'content.ts');
  const source = readFileSync(contentPath, 'utf8');

  // Tip-only import'lar (Locale, Product) çalışma anında gerekmez.
  const stripped = source.replace(/^import[^\n]*\n/gm, '');

  const { outputText } = ts.transpileModule(stripped, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: contentPath,
  });

  const module = { exports: {} };
  const factory = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText);
  factory(module.exports, () => ({}), module, contentPath, dirname(contentPath));

  const getSiteContent = module.exports.getSiteContent;
  if (typeof getSiteContent !== 'function') {
    throw new Error('content.ts evaluate edilemedi: getSiteContent bulunamadı.');
  }

  return { tr: getSiteContent('tr'), en: getSiteContent('en') };
}

/** Layout'taki toTitleCase ile aynı dönüşüm (menü etiketleri). */
function titleCase(value, locale) {
  return String(value)
    .toLocaleLowerCase(locale)
    .split(' ')
    .map((word) => (word ? word[0].toLocaleUpperCase(locale) + word.slice(1) : word))
    .join(' ');
}

/**
 * messages/{tr,en}.json nav + footer etiketlerini menü aktarımı için
 * dışa aktarır. Anahtarlar layout'taki navLink yapısıyla aynıdır.
 */
function loadNavLabels() {
  const read = (file) => JSON.parse(readFileSync(join(FRONTEND_ROOT, 'messages', file), 'utf8'));
  const tr = read('tr.json');
  const en = read('en.json');

  const navKeys = ['kurumsal', 'markalar', 'urunler', 'hizmetler', 'blog', 'kariyer', 'iletisim'];
  const legalKeys = ['kvkk', 'privacy', 'terms', 'cookies'];

  return {
    nav: {
      tr: Object.fromEntries(navKeys.map((k) => [k, titleCase(tr.nav[k], 'tr')])),
      en: Object.fromEntries(navKeys.map((k) => [k, titleCase(en.nav[k], 'en')])),
    },
    legalNav: {
      tr: Object.fromEntries(legalKeys.map((k) => [k, tr.footer[k]])),
      en: Object.fromEntries(legalKeys.map((k) => [k, en.footer[k]])),
    },
    meta: {
      name: tr.meta.siteName,
      title: tr.meta.title,
      description: tr.meta.description,
    },
  };
}

// Main function to export data
function exportData() {
  console.log('Starting data export...');

  // Katalog JSON dosyaları (kaynak: data/catalog)
  for (const file of ['categories.json', 'brands.json', 'jobs.json', 'legal.json', 'legacy-redirects.json']) {
    const source = join(CATALOG_DIR, file);
    if (existsSync(source)) {
      const data = JSON.parse(readFileSync(source, 'utf8'));
      writeFileSync(join(OUT_DIR, file), JSON.stringify(data, null, 2));
      console.log(`✓ Exported ${file}`);
    } else {
      console.warn(`! Atlandı (bulunamadı): ${source}`);
    }
  }

  // Blog: content/blog/{tr,en}/*.mdx → blog-posts.json (slug = dosya adı)
  const blogPosts = [];
  for (const locale of ['tr', 'en']) {
    const dir = join(FRONTEND_ROOT, 'content', 'blog', locale);
    if (!existsSync(dir)) {
      console.warn(`! Blog dizini bulunamadı: ${dir}`);
      continue;
    }
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.mdx')).sort()) {
      try {
        const raw = readFileSync(join(dir, file), 'utf8');
        const { data, content } = matter(raw);
        blogPosts.push({
          slug: file.replace(/\.mdx$/, ''),
          locale,
          title: String(data.title ?? file),
          description: String(data.description ?? ''),
          date: String(data.date ?? ''),
          cover: data.cover ? String(data.cover) : null,
          tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
          author: data.author ? String(data.author) : null,
          content,
        });
      } catch (err) {
        console.error(`Error processing ${file}: ${err.message}`);
      }
    }
  }
  writeFileSync(join(OUT_DIR, 'blog-posts.json'), JSON.stringify(blogPosts, null, 2));
  console.log(`✓ Exported blog-posts.json (${blogPosts.length} yazı)`);

  // Site içeriği (hero, kurumsal, hizmetler, ofis, ayarlar) + menü
  // etiketleri → content.json
  try {
    const content = loadSiteContent();
    Object.assign(content, loadNavLabels());
    writeFileSync(join(OUT_DIR, 'content.json'), JSON.stringify(content, null, 2));
    console.log('✓ Exported content.json (tr+en, nav etiketleriyle)');
  } catch (err) {
    console.error(`Error exporting content.json: ${err.message}`);
    process.exitCode = 1;
  }

  // Ürün kataloğu (normalize)
  for (const file of ['products.tr.json', 'products.en.json']) {
    const source = join(CATALOG_DIR, file);
    if (existsSync(source)) {
      const data = JSON.parse(readFileSync(source, 'utf8'));
      writeFileSync(join(OUT_DIR, file), JSON.stringify(normalizeProducts(data), null, 2));
      console.log(`✓ Exported ${file}`);
    }
  }

  console.log('✓ Data export completed successfully!');
}

// Run the export
exportData();
