import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // o painel do casal saiu de /casa para /couple
  async redirects() {
    return [
      { source: "/casa", destination: "/couple", permanent: true },
      { source: "/casa/:path*", destination: "/couple", permanent: true },
    ];
  },
  experimental: {
    // O app tem vários layouts raiz (portfolio, /mabi, /management), então o
    // 404 de URLs desconhecidas vem de app/global-not-found.tsx.
    globalNotFound: true,
  },
};

export default nextConfig;
