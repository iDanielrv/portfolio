import type { MetadataRoute } from "next";

const SITE = "https://www.danielripper.com.br";

// Explicitly welcome general crawlers and the AI/search bots that can surface
// and describe this site (ChatGPT, Gemini via Google-Extended, Perplexity).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "*",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Google-Extended",
          "PerplexityBot",
          "Applebot-Extended",
        ],
        allow: "/",
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
