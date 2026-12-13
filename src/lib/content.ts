import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const CONTENT_ROOT = path.join(process.cwd(), "content");

export type AddonLogoVariant = "wooty" | "wooty-portals" | "wooty-lockpicking";
export type AddonTheme = "wooty" | "portals" | "lockpicking";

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
  tagline: string;
  status: "released" | "coming-soon";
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

export function getAllAddons(): AddonDoc[] {
  const files = readMdxDirectory("addons");

  return files
    .map(({ slug, raw }) => {
      const { data, content } = matter(raw);
      const fm = data as Partial<AddonFrontmatter>;

      return {
        frontmatter: {
          slug: fm.slug ?? slug,
          name: fm.name ?? slug,
          tagline: fm.tagline ?? "",
          status: fm.status ?? "coming-soon",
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
}

export function getAddonBySlug(slug: string): AddonDoc | null {
  return getAllAddons().find((doc) => doc.frontmatter.slug === slug) ?? null;
}

export function getAllGuides(): GuideDoc[] {
  const files = readMdxDirectory("guides");

  return files
    .map(({ slug, raw }) => {
      const { data, content } = matter(raw);
      const fm = data as Partial<GuideFrontmatter>;

      return {
        frontmatter: {
          slug: fm.slug ?? slug,
          title: fm.title ?? slug,
          summary: fm.summary ?? "",
          topic: fm.topic ?? "Add-ons",
          draft: Boolean(fm.draft),
          updatedAt: fm.updatedAt ?? "2026-12-13",
          author: fm.author ?? "Andrew",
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
    .sort((a, b) => b.frontmatter.updatedAt.localeCompare(a.frontmatter.updatedAt));
}

export function getGuideBySlug(slug: string): GuideDoc | null {
  return getAllGuides().find((doc) => doc.frontmatter.slug === slug) ?? null;
}

export function getVideoNoteById(videoId: string): VideoNoteDoc | null {
  const files = readMdxDirectory("videos");
  const match = files.find((f) => f.slug === videoId);
  if (!match) return null;

  const { data, content } = matter(match.raw);
  const fm = data as Partial<VideoNoteFrontmatter>;

  return {
    frontmatter: {
      videoId: fm.videoId ?? videoId,
      summary: fm.summary ?? "",
      guideSlug: fm.guideSlug ?? null,
      addonSlug: fm.addonSlug ?? null,
      draft: Boolean(fm.draft),
    },
    content,
  };
}
