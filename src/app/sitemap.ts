import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";
import { getAllAddons, getAllGuides } from "@/lib/content";
import { fetchYouTubeVideos } from "@/lib/youtube";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.brand.url;
  const now = new Date();

  const staticRoutes = [
    "",
    "/addons",
    "/videos",
    "/guides",
    "/resources",
    "/community",
    "/community/build",
    "/about",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
  }));

  const addonRoutes = getAllAddons().map((addon) => ({
    url: `${base}/addons/${addon.frontmatter.slug}`,
    lastModified: addon.frontmatter.releaseDate
      ? new Date(addon.frontmatter.releaseDate)
      : now,
  }));

  const guideRoutes = getAllGuides().map((guide) => ({
    url: `${base}/guides/${guide.frontmatter.slug}`,
    lastModified: new Date(guide.frontmatter.updatedAt),
  }));

  const { videos } = await fetchYouTubeVideos();
  const videoRoutes = videos.map((video) => ({
    url: `${base}/videos/${video.slug}`,
    lastModified: video.publishedAt ? new Date(video.publishedAt) : now,
  }));

  return [...staticRoutes, ...addonRoutes, ...guideRoutes, ...videoRoutes];
}
