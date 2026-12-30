import type { MetadataRoute } from "next";
import { imageUrl, supabase } from "@/lib/supabase";
import { SITE_IS_INDEXABLE, SITE_URL } from "@/lib/seo";

const staticPages = [
  { path: "/", priority: 1, changeFrequency: "weekly" as const },
  { path: "/plots", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/projects", priority: 0.8, changeFrequency: "daily" as const },
  { path: "/map", priority: 0.7, changeFrequency: "weekly" as const },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" as const },
];
const homepageImages = [
  "/site-video-poster.jpg",
  "/planned-layout-aerial.png",
  "/future-address-aerial.png",
  "/planned-roads-plots.png",
  "/room-to-build-aerial.png",
];

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!SITE_IS_INDEXABLE) return [];

  const entries: MetadataRoute.Sitemap = staticPages.map(({ path, ...page }) => ({
    url: new URL(path, SITE_URL).toString(),
    ...page,
    ...(path === "/" ? { images: homepageImages.map((image) => new URL(image, SITE_URL).toString()) } : {}),
  }));

  if (!supabase) return entries;

  const [plots, projects] = await Promise.all([
    supabase.from("properties").select("id, property_images(path)").eq("status", "approved"),
    supabase.from("projects").select("id, image_path").eq("status", "approved"),
  ]);
  if (plots.error) throw new Error(`Could not load plot sitemap entries: ${plots.error.message}`);
  if (projects.error) throw new Error(`Could not load project sitemap entries: ${projects.error.message}`);

  for (const plot of plots.data ?? []) {
    entries.push({
      url: new URL(`/plots/${encodeURIComponent(plot.id)}`, SITE_URL).toString(),
      ...(plot.property_images?.length
        ? { images: plot.property_images.map((image: { path: string }) => imageUrl(image.path)) }
        : {}),
    });
  }
  for (const project of projects.data ?? []) {
    entries.push({
      url: new URL(`/projects/${encodeURIComponent(project.id)}`, SITE_URL).toString(),
      ...(project.image_path ? { images: [imageUrl(project.image_path)] } : {}),
    });
  }

  return entries;
}
