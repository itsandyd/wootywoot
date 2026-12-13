import { siteConfig } from "@/site.config";

export interface YouTubeDataApiStatus {
  enabled: boolean;
  source: "youtube-data-api" | "youtube-rss";
  reason: string;
}

export interface YouTubeApiVideoStubItem {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
  url: string;
  isShort: boolean;
  views: number | null;
}

/**
 * YouTube Data API v3 is strictly off unless YOUTUBE_API_KEY is present in the environment.
 * Without a key, the site falls back to the no-key YouTube RSS feed (latest 15 uploads).
 */
export function isYouTubeDataApiEnabled(): boolean {
  return Boolean(process.env.YOUTUBE_API_KEY?.trim());
}

export function getYouTubeDataApiStatus(): YouTubeDataApiStatus {
  if (isYouTubeDataApiEnabled()) {
    return {
      enabled: true,
      source: "youtube-data-api",
      reason:
        "YOUTUBE_API_KEY detected. Data API v3 stub is active and will fall back to RSS until full playlist pagination is enabled.",
    };
  }

  return {
    enabled: false,
    source: "youtube-rss",
    reason: `Showing the latest ${siteConfig.videosSection.rssLimit} uploads from ${siteConfig.videosSection.shortLabel} (${siteConfig.videosSection.handle}) on YouTube.`,
  };
}

/**
 * Stub for YouTube Data API v3 (channels -> uploads playlistItems -> videos + playlists).
 * Intentionally inactive unless YOUTUBE_API_KEY exists.
 *
 * TODO (Phase 2, once Andrew adds YOUTUBE_API_KEY in Vercel env vars):
 * 1. Convert channel ID (UC...) to uploads playlist ID (UU...) or query
 *    `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=...`
 * 2. Paginate `playlistItems` (up to 50 per request) and enrich with `videos?part=snippet,contentDetails,statistics`
 *    to unlock the full catalog beyond RSS's 15-video cap and map real YouTube playlists to topic chips.
 */
export async function fetchYouTubeDataApiVideosStub(): Promise<
  YouTubeApiVideoStubItem[] | null
> {
  if (!isYouTubeDataApiEnabled()) {
    return null;
  }

  // Stub returns null so callers seamlessly fall back to the RSS feed
  // until Andrew approves and enables full Data API v3 fetching.
  return null;
}
