import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const r2 = process.env.R2_PUBLIC_URL;

const nextConfig: NextConfig = {
  // For the Linux server. Not needed on Windows, where copying these files can fail.
  output: process.platform === "win32" ? undefined : "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Slows down compiling, and only the finished site needs it.
  reactCompiler: process.env.NODE_ENV === "production",
  // In development, keep opened pages ready for an hour instead of a minute.
  onDemandEntries: { maxInactiveAge: 60 * 60 * 1000, pagesBufferLength: 60 },
  serverExternalPackages: ["@electric-sql/pglite", "pg", "@react-pdf/renderer"],
  // Fonts for PDFs and share images, and SQL migrations, are read from disk at runtime.
  outputFileTracingIncludes: { "/api/**": ["./assets/fonts/**", "./drizzle/**"] },
  images: { remotePatterns: r2 ? [new URL(`${r2.replace(/\/$/, "")}/**`)] : [] },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
