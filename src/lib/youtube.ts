import { siteConfig } from "@/site.config";
import { getAllVideoNotes, type VideoNoteDoc } from "@/lib/content";
import { resolveVideoGameId } from "@/lib/games";
import {
  fetchYouTubeDataApiVideosStub,
  getYouTubeDataApiStatus,
  type YouTubeDataApiStatus,
} from "@/lib/youtube-api";

export type VideoTopic =
  | "Healers"
  | "Classes"
  | "Dungeons"
  | "Raids"
  | "Leveling"
  | "PvP"
  | "Add-ons"
  | "News";

export interface VideoChapter {
  timestamp: string;
  seconds: number;
  label: string;
}

export interface VideoItem {
  id: string;
  slug: string;
  game: string;
  title: string;
  cleanTitle: string;
  url: string;
  publishedAt: string;
  thumbnailUrl: string;
  description: string;
  excerpt: string;
  views: number | null;
  isShort: boolean;
  topics: VideoTopic[];
  chapters: VideoChapter[];
  authorName: string;
}

export interface VideoFeedResult {
  videos: VideoItem[];
  apiStatus: YouTubeDataApiStatus;
  error: string | null;
}

export interface ParseYouTubeRssOptions {
  defaultGame?: string;
  gameOverrides?: Record<string, string | null | undefined>;
}

export function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    )
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
}

export function cleanVideoTitle(title: string): string {
  return title
    .replace(/\s+#[A-Za-z0-9_]+/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function extractVideoChapters(description: string): VideoChapter[] {
  const chapters: VideoChapter[] = [];
  const lines = description.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const match = line.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+[-–—:]?\s*(.+)$/);
    if (!match) continue;

    const timestamp = match[1];
    const label = match[2].trim();
    if (!label) continue;

    const parts = timestamp.split(":").map(Number);
    let seconds = 0;
    if (parts.length === 2) {
      seconds = parts[0] * 60 + parts[1];
    } else if (parts.length === 3) {
      seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
    }

    chapters.push({ timestamp, seconds, label });
  }

  return chapters;
}

export function classifyVideoTopics(
  title: string,
  description: string,
): VideoTopic[] {
  const haystack = `${title}\n${description}`.toLowerCase();
  const topics: VideoTopic[] = [];

  if (
    /\b(healer|healers|holy paladin|resto|restoration|priest|healing)\b/.test(
      haystack,
    )
  ) {
    topics.push("Healers");
  }
  if (
    /\b(hunter|paladin|shaman|priest|warrior|mage|rogue|warlock|druid|talents|rotation|spec)\b/.test(
      haystack,
    )
  ) {
    topics.push("Classes");
  }
  if (
    /\b(dungeon|dungeons|boss|bosses|blackmaw|shaper'?s terrace|drops|set piece)\b/.test(
      haystack,
    )
  ) {
    topics.push("Dungeons");
  }
  if (/\b(raid|raids|onyxia|molten core)\b/.test(haystack)) {
    topics.push("Raids");
  }
  if (/\b(leveling|level 60|world buff|not 60)\b/.test(haystack)) {
    topics.push("Leveling");
  }
  if (/\b(pvp|battleground|arena)\b/.test(haystack)) {
    topics.push("PvP");
  }
  if (/\b(addon|add-on|wooty|curseforge|recipe)\b/.test(haystack)) {
    topics.push("Add-ons");
  }

  if (topics.length === 0) {
    topics.push("News");
  }

  return topics;
}

export function buildVideoExcerpt(description: string): string {
  const firstParagraph = description
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .find((p) => p.length > 0 && !/^chapters$/i.test(p));

  if (!firstParagraph) {
    return "Watch on YouTube for the full breakdown.";
  }

  if (firstParagraph.length <= 220) {
    return firstParagraph;
  }

  return `${firstParagraph.slice(0, 217).trimEnd()}...`;
}

export function parseYouTubeRssXml(
  xml: string,
  options?: ParseYouTubeRssOptions,
): VideoItem[] {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  const videos: VideoItem[] = [];
  const defaultGame = options?.defaultGame ?? siteConfig.currentGame;
  const gameOverrides = options?.gameOverrides ?? {};
  const gamesCtx = { games: siteConfig.games, currentGame: defaultGame };

  for (const match of entries) {
    const entry = match[1];
    const readTag = (pattern: RegExp): string => {
      const m = entry.match(pattern);
      return m?.[1] ? decodeXmlEntities(m[1].trim()) : "";
    };

    const id = readTag(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const title = readTag(/<title>([^<]+)<\/title>/);
    if (!id || !title) continue;

    const url =
      readTag(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/) ||
      `https://www.youtube.com/watch?v=${id}`;
    const publishedAt = readTag(/<published>([^<]+)<\/published>/);
    const thumbnailUrl =
      readTag(/<media:thumbnail[^>]*url="([^"]+)"/) ||
      `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    const description = readTag(
      /<media:description>([\s\S]*?)<\/media:description>/,
    );
    const authorName =
      readTag(/<author>\s*<name>([^<]+)<\/name>/) ||
      siteConfig.videosSection.shortLabel;
    const viewsRaw = readTag(/<media:statistics[^>]*views="(\d+)"/);
    const views = viewsRaw ? Number(viewsRaw) : null;

    const isShort =
      url.includes("/shorts/") ||
      /#shorts\b/i.test(title) ||
      /#shorts\b/i.test(description);

    const game = resolveVideoGameId(gameOverrides[id], gamesCtx);

    videos.push({
      id,
      slug: id,
      game,
      title,
      cleanTitle: cleanVideoTitle(title),
      url,
      publishedAt,
      thumbnailUrl,
      description,
      excerpt: buildVideoExcerpt(description),
      views: Number.isFinite(views) ? views : null,
      isShort,
      topics: classifyVideoTopics(title, description),
      chapters: extractVideoChapters(description),
      authorName,
    });
  }

  return videos;
}

function getVideoNoteGameOverrides(
  notes: readonly VideoNoteDoc[],
): Record<string, string | null> {
  const overrides: Record<string, string | null> = {};
  for (const note of notes) {
    if (note.frontmatter.game) {
      overrides[note.frontmatter.videoId] = note.frontmatter.game;
    }
  }
  return overrides;
}

export interface FetchYouTubeVideosOptions {
  currentGame?: string;
  videoNotes?: readonly VideoNoteDoc[];
}

export async function fetchYouTubeVideos(
  options?: FetchYouTubeVideosOptions,
): Promise<VideoFeedResult> {
  const apiStatus = getYouTubeDataApiStatus();
  const defaultGame = options?.currentGame ?? siteConfig.currentGame;
  const gameOverrides = getVideoNoteGameOverrides(
    options?.videoNotes ?? getAllVideoNotes(),
  );
  const gamesCtx = { games: siteConfig.games, currentGame: defaultGame };

  // Check optional Data API v3 stub first (always null unless YOUTUBE_API_KEY is set and enabled)
  const stubItems = await fetchYouTubeDataApiVideosStub();
  if (stubItems && stubItems.length > 0) {
    return {
      videos: stubItems.map((item) => ({
        ...item,
        slug: item.id,
        game: resolveVideoGameId(gameOverrides[item.id], gamesCtx),
        cleanTitle: cleanVideoTitle(item.title),
        excerpt: buildVideoExcerpt(item.description),
        topics: classifyVideoTopics(item.title, item.description),
        chapters: extractVideoChapters(item.description),
        authorName: siteConfig.videosSection.shortLabel,
      })),
      apiStatus,
      error: null,
    };
  }

  try {
    const response = await fetch(siteConfig.videosSection.rssUrl, {
      next: { revalidate: siteConfig.videosSection.revalidateSeconds },
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/atom+xml, application/xml, text/xml",
      },
    });

    if (!response.ok) {
      return {
        videos: [],
        apiStatus,
        error: `YouTube RSS returned HTTP ${response.status}.`,
      };
    }

    const xml = await response.text();
    const videos = parseYouTubeRssXml(xml, {
      defaultGame,
      gameOverrides,
    });

    return {
      videos,
      apiStatus,
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to reach YouTube RSS feed.";
    return {
      videos: [],
      apiStatus,
      error: message,
    };
  }
}

export async function getVideoBySlug(
  slug: string,
  options?: FetchYouTubeVideosOptions,
): Promise<{
  video: VideoItem | null;
  related: VideoItem[];
  allVideos: VideoItem[];
  apiStatus: YouTubeDataApiStatus;
}> {
  const { videos, apiStatus } = await fetchYouTubeVideos(options);
  const video =
    videos.find((item) => item.slug === slug || item.id === slug) ?? null;

  if (!video) {
    return { video: null, related: [], allVideos: videos, apiStatus };
  }

  const related = videos
    .filter((candidate) => candidate.id !== video.id)
    .sort((a, b) => {
      const aOverlap = a.topics.filter((t) => video.topics.includes(t)).length;
      const bOverlap = b.topics.filter((t) => video.topics.includes(t)).length;
      if (bOverlap !== aOverlap) return bOverlap - aOverlap;
      return a.isShort === video.isShort ? 0 : a.isShort ? 1 : -1;
    })
    .slice(0, 3);

  return { video, related, allVideos: videos, apiStatus };
}
