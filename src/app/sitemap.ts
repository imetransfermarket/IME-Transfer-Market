import { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://imetransfermarket.com";

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/factions`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/transfers`,
      lastModified: new Date(),
      changeFrequency: "hourly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: new Date(),
      changeFrequency: "hourly" as const,
      priority: 0.9,
    },
  ];

  // Dynamic faction pages
  const { data: factions } = await supabase
    .from("factions")
    .select("id, updated_at");

  const factionPages = (factions || []).map((faction) => ({
    url: `${baseUrl}/factions/${faction.id}`,
    lastModified: faction.updated_at
      ? new Date(faction.updated_at)
      : new Date(),
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));

  // Dynamic news pages
  const { data: news } = await supabase.from("news").select("id, timestamp");

  const newsPages = (news || []).map((item) => ({
    url: `${baseUrl}/news/${item.id}`,
    lastModified: item.timestamp ? new Date(item.timestamp) : new Date(),
    changeFrequency: "never" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...factionPages, ...newsPages];
}
