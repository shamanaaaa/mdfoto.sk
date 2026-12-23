/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [],
  },
  // The Christmas greetings are standalone pages in public/ (no site navigation or footer).
  // Next.js serves files from public/ only under their full name, so /vianoce is pointed at the file.
  async rewrites() {
    return [
      {
        source: "/vianoce",
        destination: "/vianoce/index.html",
      },
      // Majka's greeting for her Farmasi team and customers, the same kind of standalone page
      {
        source: "/farmasi",
        destination: "/farmasi/index.html",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/home",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
