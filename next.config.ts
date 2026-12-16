import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // old addresses from before the rename keep working
  async redirects() {
    return [
      { source: "/fish", destination: "/products", permanent: true },
      { source: "/fish/:slug", destination: "/products/:slug", permanent: true },
    ];
  },
  experimental: {
    // admin photo uploads (resized in the browser first, so well under this)
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      // product photos from Supabase Storage
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
};

export default nextConfig;
