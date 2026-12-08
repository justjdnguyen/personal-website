const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname),
  images: {
    // WebP preserves natural 35mm film grain & micro-contrast better than AVIF at high speed
    formats: ["image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 1080, 1600, 1920],
    imageSizes: [128, 384, 640, 828],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-ad9f22e5de64457aa0c06e59e52e2cc7.r2.dev",
      },
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        protocol: "https",
        hostname: "images.jimmynguyen.dev",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path(profile\\.jpg|logo_final\\.svg|favicon\\.ico)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/Jimmy_Nguyen_Resume.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
