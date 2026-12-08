import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [40, 64, 80, 96, 128, 192, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  compress: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/reciters", destination: "/sheikhs", permanent: false },
      { source: "/adhkar", destination: "/supplications", permanent: false },
      { source: "/quizzes", destination: "/quiz", permanent: false },
      { source: "/favorites", destination: "/account", permanent: false },
      { source: "/bookmarks", destination: "/account?tab=bookmarks", permanent: false },
      { source: "/login", destination: "/account?tab=sync", permanent: false },
      { source: "/auth", destination: "/account?tab=sync", permanent: false },
    ];
  },
};

export default nextConfig;
