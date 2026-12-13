import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { siteConfig } from "@/site.config";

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

export type GuideTopic =
  | "Add-ons"
  | "Dungeons"
  | "Classes"
  | "Leveling"
  | "PvP";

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

export function getAllGuides(options?: ContentQueryOptions): GuideDoc[] {
  const includeDrafts = options?.includeDrafts ?? false;
  const files = readMdxDirectory("guides");

  const docs = files
    .map(({ slug, raw }) => {
      const { data, content } = matter(raw);
      const fm = data as Partial<GuideFrontmatter>;

      return {
        frontmatter: {
          slug: fm.slug ?? slug,
          title: fm.title ?? slug,
          game:
            typeof fm.game === "string" && fm.game.trim()
              ? fm.game.trim()
              : siteConfig.currentGame,
          summary: fm.summary ?? "",
          topic: fm.topic ?? "Add-ons",
          draft: Boolean(fm.draft),
          updatedAt: fm.updatedAt ?? "2026-12-13",
          author: fm.author ?? "Wooty",
          readingTime: fm.readingTime ?? "Draft",
          videoId: fm.videoId ?? null,
          relatedAddonSlugs: Array.isArray(fm.relatedAddonSlugs)
            ? fm.relatedAddonSlugs
            : [],
          todos: Array.isArray(fm.todos) ? fm.todos : [],
        },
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
