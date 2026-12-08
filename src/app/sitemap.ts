import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://quran-gules-nine.vercel.app";
  const routes = [
    "",
    "/quran",
    "/sheikhs",
    "/supplications",
    "/hadith",
    "/prayer-times",
    "/quiz",
    "/account",
    "/contact",
    "/privacy",
    "/terms",
  ];
  const now = new Date();
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/quran" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/quran" ? 0.95 : 0.8,
  }));
}
