import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { siteConfig } from "@/site.config";
import {
  isValidGuideTopic,
  normalizeGuideTopic,
  slugifyHeading,
  VALID_GUIDE_TOPICS,
  type GuideCalloutGroup,
  type GuideInGameCallout,
  type GuideSectionLink,
  type GuideTopic,
  type GuideVideoChapter,
} from "@/lib/guide-topics";

export {
  isValidGuideTopic,
  normalizeGuideTopic,
  slugifyHeading,
  VALID_GUIDE_TOPICS,
  type GuideCalloutGroup,
  type GuideInGameCallout,
  type GuideSectionLink,
  type GuideTopic,
  type GuideVideoChapter,
};

const CONTENT_ROOT = path.join(process.cwd(), "content");

export type AddonLogoVariant = "wooty" | "wooty-portals" | "wooty-lockpicking";
export type AddonTheme = "wooty" | "portals" | "lockpicking";

export interface ContentQueryOptions {
  includeDrafts?: boolean;
}

export interface AddonCredit {
  name: string;
  role: string;
  todo?: boolean;
}

export interface AddonCommand {
  cmd: string;
  description: string;
}

export interface AddonFallbackRelease {
  version: string;
  date: string;
  summary: string;
  bullets: string[];
}

export interface AddonFrontmatter {
  slug: string;
  name: string;
  game: string;
  tagline: string;
  status: "released" | "coming-soon";
  draft: boolean;
  official: boolean;
  logo: AddonLogoVariant;
  theme: AddonTheme;
  version: string | null;
  releaseDate: string | null;
  gameVersion: string | null;
  license: string | null;
  curseForgeId: number | null;
  curseForgeUrl: string | null;
  githubRepo: string | null;
  author: string;
  credits: AddonCredit[];
  highlights: string[];
  commands: AddonCommand[];
  fallbackChangelog: AddonFallbackRelease[];
  todos: string[];
  relatedGuideSlugs: string[];
  relatedVideoIds: string[];
  order: number;
}

export interface AddonDoc {
  frontmatter: AddonFrontmatter;
  content: string;
}

export interface GuideFrontmatter {
  slug: string;
  title: string;
  game: string;
  summary: string;
  topic: GuideTopic;
  draft: boolean;
  updatedAt: string;
  author: string;
  readingTime: string;
  videoId: string | null;
  relatedAddonSlugs: string[];
  todos: string[];
  tldr?: string[];
  callouts?: GuideCalloutGroup[];
  inGameCallout?: GuideInGameCallout;
  ogChips?: string[];
  videoChapters?: GuideVideoChapter[];
}

export interface GuideDoc {
  frontmatter: GuideFrontmatter;
  content: string;
}

export interface VideoNoteFrontmatter {
  videoId: string;
  game: string | null;
  summary: string;
  guideSlug: string | null;
  addonSlug: string | null;
  draft: boolean;
}

export interface VideoNoteDoc {
  frontmatter: VideoNoteFrontmatter;
  content: string;
}

function readMdxDirectory(subdir: string): Array<{ slug: string; raw: string }> {
  const dir = path.join(CONTENT_ROOT, subdir);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => ({
      slug: file.replace(/\.mdx$/, ""),
      raw: fs.readFileSync(path.join(dir, file), "utf8"),
    }));
}

export function getAllAddons(options?: ContentQueryOptions): AddonDoc[] {
  const includeDrafts = options?.includeDrafts ?? false;
  const files = readMdxDirectory("addons");

  const docs = files
    .map(({ slug, raw }) => {
      const { data, content } = matter(raw);
      const fm = data as Partial<AddonFrontmatter>;

      return {
        frontmatter: {
          slug: fm.slug ?? slug,
          name: fm.name ?? slug,
          game:
            typeof fm.game === "string" && fm.game.trim()
              ? fm.game.trim()
              : siteConfig.currentGame,
          tagline: fm.tagline ?? "",
          status: fm.status ?? "coming-soon",
          draft: Boolean(fm.draft),
          official: Boolean(fm.official),
          logo: fm.logo ?? "wooty",
          theme: fm.theme ?? "wooty",
          version: fm.version ?? null,
          releaseDate: fm.releaseDate ?? null,
          gameVersion: fm.gameVersion ?? null,
          license: fm.license ?? null,
          curseForgeId: fm.curseForgeId ?? null,
          curseForgeUrl: fm.curseForgeUrl ?? null,
          githubRepo: fm.githubRepo ?? null,
          author: fm.author ?? "Unknown",
          credits: Array.isArray(fm.credits) ? fm.credits : [],
          highlights: Array.isArray(fm.highlights) ? fm.highlights : [],
          commands: Array.isArray(fm.commands) ? fm.commands : [],
          fallbackChangelog: Array.isArray(fm.fallbackChangelog)
            ? fm.fallbackChangelog
            : [],
          todos: Array.isArray(fm.todos) ? fm.todos : [],
          relatedGuideSlugs: Array.isArray(fm.relatedGuideSlugs)
            ? fm.relatedGuideSlugs
            : [],
          relatedVideoIds: Array.isArray(fm.relatedVideoIds)
            ? fm.relatedVideoIds
            : [],
          order: typeof fm.order === "number" ? fm.order : 99,
        },
        content,
      };
    })
    .sort((a, b) => a.frontmatter.order - b.frontmatter.order);

  return includeDrafts ? docs : docs.filter((doc) => !doc.frontmatter.draft);
}

export function getAddonBySlug(
  slug: string,
  options?: ContentQueryOptions,
): AddonDoc | null {
  return (
    getAllAddons(options).find((doc) => doc.frontmatter.slug === slug) ?? null
  );
}

function sanitizeStringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const cleaned = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeGuideCallouts(value: unknown): GuideCalloutGroup[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const groups: GuideCalloutGroup[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const raw = entry as { label?: unknown; items?: unknown };
    const label = typeof raw.label === "string" ? raw.label.trim() : "";
    const items = sanitizeStringList(raw.items);
    if (label && items && items.length > 0) {
      groups.push({ label, items });
    }
  }
  return groups.length > 0 ? groups : undefined;
}

function sanitizeInGameCallout(
  value: unknown,
): GuideInGameCallout | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as { label?: unknown; text?: unknown };
  const text = typeof raw.text === "string" ? raw.text.trim() : "";
  if (!text) return undefined;
  const label =
    typeof raw.label === "string" && raw.label.trim()
      ? raw.label.trim()
      : undefined;
  return label ? { label, text } : { text };
}

function sanitizeVideoChapters(
  value: unknown,
): GuideVideoChapter[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const chapters: GuideVideoChapter[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const raw = entry as {
      timestamp?: unknown;
      seconds?: unknown;
      label?: unknown;
    };
    const timestamp =
      typeof raw.timestamp === "string" ? raw.timestamp.trim() : "";
    const label = typeof raw.label === "string" ? raw.label.trim() : "";
    const seconds = typeof raw.seconds === "number" ? raw.seconds : NaN;
    if (timestamp && label && Number.isFinite(seconds) && seconds >= 0) {
      chapters.push({ timestamp, seconds, label });
    }
  }
  return chapters.length > 0 ? chapters : undefined;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

export function extractGuideSections(markdown: string): GuideSectionLink[] {
  const sections: GuideSectionLink[] = [];
  const seen = new Map<string, number>();
  let inFence = false;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = trimmed.match(/^##\s+(.+?)\s*#*$/);
    if (!match) continue;

    const title = stripInlineMarkdown(match[1]);
    const baseId = slugifyHeading(title);
    if (!title || !baseId) continue;

    const count = seen.get(baseId) ?? 0;
    seen.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
    sections.push({ id, title });
  }

  return sections;
}

export function parseGuideFrontmatter(
  data: Record<string, unknown>,
  fallbackSlug: string,
): GuideFrontmatter {
  const fm = data as Partial<GuideFrontmatter>;
  const tldr = sanitizeStringList(fm.tldr);
  const callouts = sanitizeGuideCallouts(fm.callouts);
  const inGameCallout = sanitizeInGameCallout(fm.inGameCallout);
  const ogChips = sanitizeStringList(fm.ogChips);
  const videoChapters = sanitizeVideoChapters(fm.videoChapters);

  return {
    slug: typeof fm.slug === "string" && fm.slug.trim() ? fm.slug.trim() : fallbackSlug,
    title: typeof fm.title === "string" && fm.title.trim() ? fm.title.trim() : fallbackSlug,
    game:
      typeof fm.game === "string" && fm.game.trim()
        ? fm.game.trim()
        : siteConfig.currentGame,
    summary: typeof fm.summary === "string" ? fm.summary.trim() : "",
    topic: normalizeGuideTopic(fm.topic),
    draft: Boolean(fm.draft),
    updatedAt:
      typeof fm.updatedAt === "string" && fm.updatedAt.trim()
        ? fm.updatedAt.trim()
        : "2026-12-13",
    author:
      typeof fm.author === "string" && fm.author.trim()
        ? fm.author.trim()
        : "Wooty",
    readingTime:
      typeof fm.readingTime === "string" && fm.readingTime.trim()
        ? fm.readingTime.trim()
        : "Draft",
    videoId:
      typeof fm.videoId === "string" && fm.videoId.trim()
        ? fm.videoId.trim()
        : null,
    relatedAddonSlugs: Array.isArray(fm.relatedAddonSlugs)
      ? fm.relatedAddonSlugs.filter((s): s is string => typeof s === "string")
      : [],
    todos: Array.isArray(fm.todos)
      ? fm.todos.filter((s): s is string => typeof s === "string")
      : [],
    ...(tldr ? { tldr } : {}),
    ...(callouts ? { callouts } : {}),
    ...(inGameCallout ? { inGameCallout } : {}),
    ...(ogChips ? { ogChips } : {}),
    ...(videoChapters ? { videoChapters } : {}),
  };
}

export function getAllGuides(options?: ContentQueryOptions): GuideDoc[] {
  const includeDrafts = options?.includeDrafts ?? false;
  const files = readMdxDirectory("guides");

  const docs = files
    .map(({ slug, raw }) => {
      const { data, content } = matter(raw);
      return {
        frontmatter: parseGuideFrontmatter(
          data as Record<string, unknown>,
          slug,
        ),
        content,
      };
    })
    .sort((a, b) =>
      b.frontmatter.updatedAt.localeCompare(a.frontmatter.updatedAt),
    );

  return includeDrafts ? docs : docs.filter((doc) => !doc.frontmatter.draft);
}

export function getGuideBySlug(
  slug: string,
  options?: ContentQueryOptions,
): GuideDoc | null {
  return (
    getAllGuides(options).find((doc) => doc.frontmatter.slug === slug) ?? null
  );
}

export function getAllVideoNotes(
  options?: ContentQueryOptions,
): VideoNoteDoc[] {
  const includeDrafts = options?.includeDrafts ?? false;
  const files = readMdxDirectory("videos");

  const docs = files.map(({ slug, raw }) => {
    const { data, content } = matter(raw);
    const fm = data as Partial<VideoNoteFrontmatter>;

    return {
      frontmatter: {
        videoId: fm.videoId ?? slug,
        game:
          typeof fm.game === "string" && fm.game.trim()
            ? fm.game.trim()
            : null,
        summary: fm.summary ?? "",
        guideSlug: fm.guideSlug ?? null,
        addonSlug: fm.addonSlug ?? null,
        draft: Boolean(fm.draft),
      },
      content,
    };
  });

  return includeDrafts ? docs : docs.filter((doc) => !doc.frontmatter.draft);
}

export function getVideoNoteById(
  videoId: string,
  options?: ContentQueryOptions,
): VideoNoteDoc | null {
  return (
    getAllVideoNotes(options).find(
      (note) => note.frontmatter.videoId === videoId,
    ) ?? null
  );
}
