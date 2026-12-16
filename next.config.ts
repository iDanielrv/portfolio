import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // o painel do casal saiu de /casa para /couple
      { source: "/casa", destination: "/couple", permanent: true },
      { source: "/casa/:path*", destination: "/couple", permanent: true },
      // o site da Mabi Carnes saiu do portfolio para o domínio do cliente (repo iDanielrv/mabi-site)
      { source: "/mabi", destination: "https://mabicarnes.com.br", permanent: true },
      { source: "/mabi/:path*", destination: "https://mabicarnes.com.br", permanent: true },
    ];
  },
  experimental: {
    // O app tem vários layouts raiz (portfolio, /pt, /couple), então o
    // 404 de URLs desconhecidas vem de app/global-not-found.tsx.
    globalNotFound: true,
  },
};

export default nextConfig;
