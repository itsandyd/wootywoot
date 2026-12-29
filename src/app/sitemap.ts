import type { MetadataRoute } from "next";
import { hasTipJar, siteConfig } from "@/site.config";
import {
  getAddonsData,
  getGuidesData,
  getSiteData,
  getVideoNotesData,
} from "@/lib/data";
import { fetchYouTubeVideos } from "@/lib/youtube";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.brand.url;
  const now = new Date();

  const staticRoutes = [
    "",
    "/videos",
    "/guides",
    "/addons",
    "/resources",
    "/community",
    "/community/build",
    "/about",
    ...(hasTipJar() ? [siteConfig.support.tipPath] : []),
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
  }));

  const [siteData, addons, guides, videoNotes] = await Promise.all([
    getSiteData(),
    getAddonsData(),
    getGuidesData(),
    getVideoNotesData(),
  ]);

  const addonRoutes = addons.map((addon) => ({
    url: `${base}/addons/${addon.frontmatter.slug}`,
    lastModified: addon.frontmatter.releaseDate
      ? new Date(addon.frontmatter.releaseDate)
      : now,
  }));

  const guideRoutes = guides.map((guide) => ({
    url: `${base}/guides/${guide.frontmatter.slug}`,
    lastModified: new Date(guide.frontmatter.updatedAt),
  }));

  const { videos } = await fetchYouTubeVideos({
    currentGame: siteData.currentGame,
    videoNotes,
  });
  const videoRoutes = videos.map((video) => ({
    url: `${base}/videos/${video.slug}`,
    lastModified: video.publishedAt ? new Date(video.publishedAt) : now,
  }));

  return [...staticRoutes, ...addonRoutes, ...guideRoutes, ...videoRoutes];
}
