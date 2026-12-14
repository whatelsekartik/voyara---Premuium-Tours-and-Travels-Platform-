import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Arena serves previews from dynamic `{port}-{sandbox}.e2b.app` hosts.
  // Permit their dev-only HMR requests so the live preview stays connected.
  allowedDevOrigins: ["*.e2b.app"],
  images: {
    // Keep the site's preferred quality and Next's default in the optimizer allowlist.
    qualities: [75, 82],
    // Cloudinary is supported for admin-uploaded imagery; local /images are unoptimised static assets.
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
