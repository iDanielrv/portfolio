import type { MetadataRoute } from "next";

const SITE = "https://www.danielripper.com.br";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const routes = ["", "/labs", "/design", "/management", "/mabi"];

  return routes.map((path) => ({
    url: `${SITE}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
