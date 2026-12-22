import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // o site da Mabi Carnes saiu do portfolio para o domínio do cliente (repo iDanielrv/mabi-site)
      { source: "/mabi", destination: "https://mabicarnes.com.br", permanent: true },
      { source: "/mabi/:path*", destination: "https://mabicarnes.com.br", permanent: true },
    ];
  },
  experimental: {
    // O app tem vários layouts raiz ((site) e (site-pt)), então o
    // 404 de URLs desconhecidas vem de app/global-not-found.tsx.
    globalNotFound: true,
  },
};

export default nextConfig;
