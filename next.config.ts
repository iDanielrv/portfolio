import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // O app tem vários layouts raiz (portfolio, /mabi, /management), então o
    // 404 de URLs desconhecidas vem de app/global-not-found.tsx.
    globalNotFound: true,
  },
};

export default nextConfig;
