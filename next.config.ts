import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
// legacyRedirects artık backend /api/v1/redirects uç noktasından gelir;
// build sırasında statik JSON'a bağımlılık yok.
const legacyRedirects: Array<{ source: string; destination: string; permanent?: boolean }> = [];

/** next-intl istek yapılandırmını bağlar (mesaj dosyaları + locale çözümü) */
const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      // Backend Spatie MediaLibrary public disk URL'leri (dev + prod)
      { protocol: "http", hostname: "localhost", port: "8000" },
      { protocol: "https", hostname: "mirais.com.tr" },
      { protocol: "https", hostname: "www.mirais.com.tr" },
      // Backend API alt domaininden gelen medyalar (api.mirais.com.tr/storage/...)
      { protocol: "https", hostname: "api.mirais.com.tr" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/apple-touch-icon-precomposed.png",
        destination: "/apple-touch-icon.png",
        statusCode: 302,
      },
      ...legacyRedirects.map((redirect) => ({
        source: redirect.source,
        destination: redirect.destination,
        statusCode: redirect.permanent ? 301 : 302,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer) {
      const minimizer = config.optimization?.minimizer;
      if (Array.isArray(minimizer)) {
        config.optimization.minimizer = minimizer.filter(
          (plugin) =>
            plugin &&
            plugin.constructor &&
            plugin.constructor.name !== "CssMinimizerPlugin",
        );
      }
    }
    return config;
  },
};

export default withNextIntl(nextConfig);
