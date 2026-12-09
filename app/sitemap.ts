import { SITE } from "@/lib/site";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  // a home existe em inglês (/) e em português (/pt); cada uma aponta a outra
  const homeLanguages = { en: SITE, "pt-BR": `${SITE}/pt` };

  return [
    { url: SITE, lastModified, changeFrequency: "monthly", priority: 1, alternates: { languages: homeLanguages } },
    { url: `${SITE}/pt`, lastModified, changeFrequency: "monthly", priority: 1, alternates: { languages: homeLanguages } },
    // /design e /management são internas (noindex) e ficam de fora
    { url: `${SITE}/labs`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/mabi`, lastModified, changeFrequency: "monthly", priority: 0.7 },
  ];
}
