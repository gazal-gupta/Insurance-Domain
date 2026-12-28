/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdf-parse (via pdfjs-dist) breaks when webpack tries to bundle it into
  // a route handler — keep it as a real Node require at runtime instead.
  // (Next.js 14.2's stable config key is still under `experimental`; it
  // moved to the top-level `serverExternalPackages` in Next.js 15.)
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse", "pdfjs-dist"],
  },
};

export default nextConfig;
