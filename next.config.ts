import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // Cache Components + Partial Prefetching: статический shell страниц
  // отдаётся мгновенно, данные из /src/data читаются на этапе сборки.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Разрешаем dev-запросы с preview-домена песочницы (например, 3000-xxx.e2b.app)
  allowedDevOrigins: ["*.e2b.app", "**.e2b.app"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
