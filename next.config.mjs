/** @type {import('next').NextConfig} */
const nextConfig = {
  // Phase-0: keep builds unblocked by lint style rules (we use <img> for
  // placeholder art before real assets land). Re-enable before production.
  eslint: { ignoreDuringBuilds: true },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
