import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { siteConfig, type GameConfig } from "@/site.config";
import type { GamesContext } from "@/lib/games";
import {
  getAddonBySlug as getLocalAddonBySlug,
  getAllAddons as getLocalAddons,
  getAllGuides as getLocalGuides,
  getAllVideoNotes as getLocalVideoNotes,
  getGuideBySlug as getLocalGuideBySlug,
  getVideoNoteById as getLocalVideoNoteById,
  normalizeGuideTopic,
  VALID_GUIDE_TOPICS,
  type AddonDoc,
  type GuideDoc,
  type VideoNoteDoc,
} from "@/lib/content";
import type {
  PlannedToolItem,
  ResourceLinkItem,
} from "@/components/ResourcesCatalogClient";

const DEFAULT_HERO_HEADLINE = `Hey, I'm ${siteConfig.brand.persona}.`;
const DEFAULT_HERO_SUBTITLE = `Watch ${siteConfig.videosSection.shortLabel} (${siteConfig.videosSection.handle}) on YouTube, grab open-source Wooty add-ons, and hang out with the community for whatever we're playing next.`;

const FALLBACK_LINKS: readonly ResourceLinkItem[] = [
  {
    title: "Wooty Portals on CurseForge",
    description:
      "Official CurseForge project (#1830078) for installing and updating Wooty Portals on WoW Forever 1.60.1.",
    href: "https://www.curseforge.com/wow/addons/wooty-portals",
    tag: "CurseForge",
    game: "wow-forever",
  },
  {
    title: "Wooty Portals Public Source (MIT)",
    description:
      "Public GitHub repository for reading the released Lua source and opening contributor pull requests.",
    href: "https://github.com/itsandyd/wooty-portals",
    tag: "GitHub",
    game: "wow-forever",
  },
  {
    title: siteConfig.videosSection.label,
    description: `Full video guides, breakdowns, tips, and Shorts from ${siteConfig.videosSection.shortLabel} (${siteConfig.videosSection.handle}) for the games we play.`,
    href: siteConfig.videosSection.channelUrl,
    tag: "YouTube",
    game: "all",
  },
  {
    title: `${siteConfig.community.discordServerName} Discord Server`,
    description:
      "Hang out with the Wooty community, report add-on bugs, and follow upcoming releases.",
    href: siteConfig.community.discordInviteUrl,
    tag: "Discord",
    game: "all",
  },
];

const FALLBACK_TOOLS: readonly PlannedToolItem[] = [
  {
    title: "Interactive WoW Forever Maps",
    status: "Planned (Phase 2)",
    description:
      "Interactive browser map for quick dungeon entrances, flight paths, and inn pickups.",
    icon: "map",
    game: "wow-forever",
  },
  {
    title: "Mage Portal & Liminal Passage Reference",
    status: "Planned (Phase 2)",
    description:
      "Quick-reference portal city list, supported Liminal Passage inns, and Wooty Portals message variable reference (%destination%, %location%, %subzone%).",
    icon: "compass",
    game: "wow-forever",
  },
  {
    title: "Dungeon Loot & Set Tracker",
    status: "Planned (Phase 2)",
    description:
      "Filterable drop table paired with our dungeon videos once verified drop data is added.",
    icon: "scroll",
    game: "wow-forever",
  },
];

function hasConvexUrl(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CONVEX_URL?.trim());
}

export interface SiteData {
  games: readonly GameConfig[];
  currentGame: string;
  gamesCtx: GamesContext;
  heroHeadline: string;
  heroSubtitle: string;
  source: "convex" | "fallback";
}

export async function getSiteData(): Promise<SiteData> {
  if (hasConvexUrl()) {
    try {
      const bootstrap = await fetchQuery(api.site.getPublicBootstrap, {});
      if (bootstrap.games.length > 0) {
        const games: GameConfig[] = bootstrap.games.map((g) => ({
          id: g.slug,
          name: g.name,
          description: g.description,
        }));
        const currentGame =
          bootstrap.settings?.currentGameId ?? games[0].id;
        return {
          games,
          currentGame,
          gamesCtx: { games, currentGame },
          heroHeadline:
            bootstrap.settings?.heroHeadline ?? DEFAULT_HERO_HEADLINE,
          heroSubtitle:
            bootstrap.settings?.heroSubtitle ?? DEFAULT_HERO_SUBTITLE,
          source: "convex",
        };
      }
    } catch {
      // Fall back to site.config.ts defaults if Convex is unreachable
    }
  }

  return {
    games: siteConfig.games,
    currentGame: siteConfig.currentGame,
    gamesCtx: {
      games: siteConfig.games,
      currentGame: siteConfig.currentGame,
    },
    heroHeadline: DEFAULT_HERO_HEADLINE,
    heroSubtitle: DEFAULT_HERO_SUBTITLE,
    source: "fallback",
  };
}

function mapConvexAddon(
  doc: NonNullable<
    Awaited<ReturnType<typeof fetchQuery<typeof api.content.getAddonBySlug>>>
  >,
): AddonDoc {
  return {
    frontmatter: {
      slug: doc.slug,
      name: doc.name,
      game: doc.game,
      tagline: doc.tagline,
      status: doc.status,
      draft: Boolean(doc.draft),
      official: doc.official,
      logo: doc.logo,
      theme: doc.theme,
      version: doc.version ?? null,
      releaseDate: doc.releaseDate ?? null,
      gameVersion: doc.gameVersion ?? null,
      license: doc.license ?? null,
      curseForgeId: doc.curseForgeId ?? null,
      curseForgeUrl: doc.curseForgeUrl ?? null,
      githubRepo: doc.githubRepo ?? null,
      author: doc.author,
      credits: doc.credits,
      highlights: doc.highlights,
      commands: doc.commands,
      fallbackChangelog: doc.fallbackChangelog,
      todos: [],
      relatedGuideSlugs: doc.relatedGuideSlugs,
      relatedVideoIds: doc.relatedVideoIds,
      order: doc.order,
    },
    content: doc.bodyMarkdown,
  };
}

export { VALID_GUIDE_TOPICS, normalizeGuideTopic };

function mapConvexGuide(
  doc: NonNullable<
    Awaited<ReturnType<typeof fetchQuery<typeof api.content.getGuideBySlug>>>
  >,
): GuideDoc {
  return {
    frontmatter: {
      slug: doc.slug,
      title: doc.title,
      game: doc.game,
      summary: doc.summary,
      topic: normalizeGuideTopic(doc.topic),
      draft: doc.draft,
      updatedAt: doc.updatedAt,
      author: doc.author,
      readingTime: doc.readingTime,
      videoId: doc.videoId ?? null,
      relatedAddonSlugs: doc.relatedAddonSlugs,
      todos: [],
      ...(doc.tldr && doc.tldr.length > 0 ? { tldr: doc.tldr } : {}),
      ...(doc.callouts && doc.callouts.length > 0
        ? { callouts: doc.callouts }
        : {}),
      ...(doc.inGameCallout ? { inGameCallout: doc.inGameCallout } : {}),
      ...(doc.ogChips && doc.ogChips.length > 0
        ? { ogChips: doc.ogChips }
        : {}),
      ...(doc.videoChapters && doc.videoChapters.length > 0
        ? { videoChapters: doc.videoChapters }
        : {}),
    },
    content: doc.bodyMarkdown,
  };
}

function stripLocalAddonTodos(doc: AddonDoc): AddonDoc {
  return {
    ...doc,
    frontmatter: {
      ...doc.frontmatter,
      todos: [],
    },
  };
}

function stripLocalGuideTodos(doc: GuideDoc): GuideDoc {
  return {
    ...doc,
    frontmatter: {
      ...doc.frontmatter,
      todos: [],
    },
  };
}

function mapConvexVideoNote(
  doc: NonNullable<
    Awaited<ReturnType<typeof fetchQuery<typeof api.content.getVideoNoteById>>>
  >,
): VideoNoteDoc {
  return {
    frontmatter: {
      videoId: doc.videoId,
      game: doc.game ?? null,
      summary: doc.summary,
      guideSlug: doc.guideSlug ?? null,
      addonSlug: doc.addonSlug ?? null,
      draft: doc.draft,
    },
    content: doc.bodyMarkdown,
  };
}

export async function getAddonsData(): Promise<AddonDoc[]> {
  if (hasConvexUrl()) {
    try {
      const rows = await fetchQuery(api.content.listAddons, {});
      return rows.map(mapConvexAddon);
    } catch {
      // Fall back to MDX files
    }
  }
  return getLocalAddons().map(stripLocalAddonTodos);
}

export async function getAddonDataBySlug(
  slug: string,
): Promise<AddonDoc | null> {
  if (hasConvexUrl()) {
    try {
      const row = await fetchQuery(api.content.getAddonBySlug, { slug });
      return row ? mapConvexAddon(row) : null;
    } catch {
      // Fall back to MDX files
    }
  }
  const local = getLocalAddonBySlug(slug);
  return local ? stripLocalAddonTodos(local) : null;
}

export async function getGuidesData(): Promise<GuideDoc[]> {
  if (hasConvexUrl()) {
    try {
      const rows = await fetchQuery(api.content.listGuides, {});
      return rows.map(mapConvexGuide);
    } catch {
      // Fall back to MDX files
    }
  }
  return getLocalGuides().map(stripLocalGuideTodos);
}

export async function getGuideDataBySlug(
  slug: string,
): Promise<GuideDoc | null> {
  if (hasConvexUrl()) {
    try {
      const row = await fetchQuery(api.content.getGuideBySlug, { slug });
      return row ? mapConvexGuide(row) : null;
    } catch {
      // Fall back to MDX files
    }
  }
  const local = getLocalGuideBySlug(slug);
  return local ? stripLocalGuideTodos(local) : null;
}

export async function getVideoNotesData(): Promise<VideoNoteDoc[]> {
  if (hasConvexUrl()) {
    try {
      const rows = await fetchQuery(api.content.listVideoNotes, {});
      return rows.map(mapConvexVideoNote);
    } catch {
      // Fall back to MDX files
    }
  }
  return getLocalVideoNotes();
}

export async function getVideoNoteDataById(
  videoId: string,
): Promise<VideoNoteDoc | null> {
  if (hasConvexUrl()) {
    try {
      const row = await fetchQuery(api.content.getVideoNoteById, { videoId });
      return row ? mapConvexVideoNote(row) : null;
    } catch {
      // Fall back to MDX files
    }
  }
  return getLocalVideoNoteById(videoId);
}

export async function getResourcesData(): Promise<{
  links: readonly ResourceLinkItem[];
  tools: readonly PlannedToolItem[];
}> {
  if (hasConvexUrl()) {
    try {
      const data = await fetchQuery(api.content.listResources, {});
      if (data.links.length > 0 || data.tools.length > 0) {
        return {
          links: data.links.map((item) => ({
            title: item.title,
            description: item.description,
            href: item.href ?? "#",
            tag: item.tag ?? "Link",
            game: item.game,
          })),
          tools: data.tools.map((item) => ({
            title: item.title,
            status: item.status ?? "Planned",
            description: item.description,
            icon: item.icon ?? "map",
            game: item.game,
          })),
        };
      }
    } catch {
      // Fall back to defaults
    }
  }

  return { links: FALLBACK_LINKS, tools: FALLBACK_TOOLS };
}
