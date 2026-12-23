import { internalMutation } from "./_generated/server";
import { PUBLISHED_BUILD_ADDONS_GUIDE } from "./lib/buildAddonsGuide";
import { PUBLISHED_PORTALS_GUIDE } from "./lib/portalsGuide";
import {
  PUBLISHED_VIDEO_GUIDES_BATCH_1,
  PUBLISHED_VIDEO_NOTES_BATCH_1,
} from "./lib/videoGuidesBatch1";
import {
  sanitizePublicCredits,
  sanitizePublicHighlights,
} from "./lib/visibility";

/**
 * Batch 1 migration: removes visible TODO / placeholder copy from existing
 * Convex rows and updates the site persona & YouTube handle URL while
 * preserving internal `todos` arrays for `/admin`.
 *
 * Run against dev:  bunx convex run migrations:batch1CleanPublicCopy
 * Run against prod: bunx convex run --prod migrations:batch1CleanPublicCopy
 */
export const batch1CleanPublicCopy = internalMutation({
  args: {},
  handler: async (ctx) => {
    const updated: string[] = [];

    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();

    if (settings) {
      await ctx.db.patch(settings._id, {
        heroHeadline: "Hey, I'm Wooty from WootyWoot.com.",
        heroSubtitle:
          "Watch WootyWoot (@itswootywoot) on YouTube, grab open-source Wooty add-ons, and hang out with the community for whatever we're playing next.",
        youtubeChannelUrl: "https://www.youtube.com/@itswootywoot",
        updatedAt: Date.now(),
      });
      updated.push("siteSettings:main");
    }

    const portals = await ctx.db
      .query("addons")
      .withIndex("by_slug", (q) => q.eq("slug", "wooty-portals"))
      .unique();

    if (portals) {
      await ctx.db.patch(portals._id, {
        credits: sanitizePublicCredits(portals.credits),
        highlights: sanitizePublicHighlights(portals.highlights),
      });
      updated.push("addons:wooty-portals");
    }

    const lockpicking = await ctx.db
      .query("addons")
      .withIndex("by_slug", (q) => q.eq("slug", "wooty-lockpicking"))
      .unique();

    if (lockpicking) {
      const cleanedBody = lockpicking.bodyMarkdown.includes(
        "What is still needed before launch",
      )
        ? `## Coming soon

**Wooty Lockpicking** is a community-made rogue lockbox tracker created by **LJay**. It has its own Wooty family mark — the steel radial gradient and gold padlock \`W\` — and its own channel in the Wooty Discord (\`#wooty-lockpicking\`).

Download links, commands, and release notes will appear here once it launches. Want updates or want to test it early? Hop into the **Wooty Discord** and check \`#wooty-lockpicking\`.`
        : lockpicking.bodyMarkdown;

      await ctx.db.patch(lockpicking._id, {
        credits: sanitizePublicCredits(lockpicking.credits),
        highlights: sanitizePublicHighlights(lockpicking.highlights),
        bodyMarkdown: cleanedBody,
      });
      updated.push("addons:wooty-lockpicking");
    }

    const youtubeResource = await ctx.db
      .query("resources")
      .withIndex("by_slug", (q) => q.eq("slug", "wooty-youtube"))
      .unique();

    if (youtubeResource) {
      await ctx.db.patch(youtubeResource._id, {
        title: "WootyWoot on YouTube",
        description:
          "Full video guides, breakdowns, tips, and Shorts from WootyWoot (@itswootywoot) for the games we play.",
        href: "https://www.youtube.com/@itswootywoot",
      });
      updated.push("resources:wooty-youtube");
    }

    const portalRefResource = await ctx.db
      .query("resources")
      .withIndex("by_slug", (q) => q.eq("slug", "portal-liminal-reference"))
      .unique();

    if (portalRefResource) {
      await ctx.db.patch(portalRefResource._id, {
        description:
          "Quick-reference portal city list, supported Liminal Passage inns, and Wooty Portals message variable reference (%destination%, %location%, %subzone%).",
      });
      updated.push("resources:portal-liminal-reference");
    }

    return { updated };
  },
});

/**
 * Batch 2 migration: publishes the verified `selling-portals-with-wooty-portals`
 * guide in Convex (idempotent, non-destructive — patches only that single guide
 * row, zero deletions, zero user record changes, leaves other draft guides untouched).
 *
 * Run against dev:  bunx convex run migrations:batch2PublishPortalsGuide
 * Run against prod: bunx convex run --prod migrations:batch2PublishPortalsGuide
 */
export const batch2PublishPortalsGuide = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) =>
        q.eq("slug", PUBLISHED_PORTALS_GUIDE.slug),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        title: PUBLISHED_PORTALS_GUIDE.title,
        game: PUBLISHED_PORTALS_GUIDE.game,
        summary: PUBLISHED_PORTALS_GUIDE.summary,
        topic: PUBLISHED_PORTALS_GUIDE.topic,
        draft: PUBLISHED_PORTALS_GUIDE.draft,
        updatedAt: PUBLISHED_PORTALS_GUIDE.updatedAt,
        author: PUBLISHED_PORTALS_GUIDE.author,
        readingTime: PUBLISHED_PORTALS_GUIDE.readingTime,
        videoId: PUBLISHED_PORTALS_GUIDE.videoId,
        relatedAddonSlugs: PUBLISHED_PORTALS_GUIDE.relatedAddonSlugs,
        todos: PUBLISHED_PORTALS_GUIDE.todos,
        bodyMarkdown: PUBLISHED_PORTALS_GUIDE.bodyMarkdown,
      });
      return {
        action: "patched" as const,
        slug: PUBLISHED_PORTALS_GUIDE.slug,
      };
    }

    await ctx.db.insert("guides", PUBLISHED_PORTALS_GUIDE);
    return {
      action: "inserted" as const,
      slug: PUBLISHED_PORTALS_GUIDE.slug,
    };
  },
});

/**
 * Batch 3 migration: publishes the 4 video-derived evergreen guides
 * (`wow-forever-dungeons-overview`, `wow-forever-hunter-guide`,
 * `blackmaw-hold-dungeon-guide`, `shapers-terrace-prep-guide`) and their 4
 * companion `videoNotes` rows.
 *
 * Idempotent and non-destructive:
 * - Upserts ONLY these 4 guides and 4 companion videoNotes.
 * - Zero `ctx.db.delete(...)` calls.
 * - Zero user record changes.
 * - Leaves `selling-portals-with-wooty-portals` untouched.
 *
 * Run against dev:  bunx convex run migrations:batch3PublishVideoGuides
 * Run against prod: bunx convex run --prod migrations:batch3PublishVideoGuides
 */
export const batch3PublishVideoGuides = internalMutation({
  args: {},
  handler: async (ctx) => {
    const guides: Array<{ slug: string; action: "patched" | "inserted" }> = [];
    const videoNotes: Array<{
      videoId: string;
      action: "patched" | "inserted";
    }> = [];

    for (const guide of PUBLISHED_VIDEO_GUIDES_BATCH_1) {
      const existing = await ctx.db
        .query("guides")
        .withIndex("by_slug", (q) => q.eq("slug", guide.slug))
        .unique();

      if (existing) {
        await ctx.db.patch(existing._id, {
          title: guide.title,
          game: guide.game,
          summary: guide.summary,
          topic: guide.topic,
          draft: guide.draft,
          updatedAt: guide.updatedAt,
          author: guide.author,
          readingTime: guide.readingTime,
          videoId: guide.videoId,
          relatedAddonSlugs: guide.relatedAddonSlugs,
          todos: guide.todos,
          bodyMarkdown: guide.bodyMarkdown,
        });
        guides.push({ slug: guide.slug, action: "patched" });
      } else {
        await ctx.db.insert("guides", guide);
        guides.push({ slug: guide.slug, action: "inserted" });
      }
    }

    for (const note of PUBLISHED_VIDEO_NOTES_BATCH_1) {
      const existing = await ctx.db
        .query("videoNotes")
        .withIndex("by_videoId", (q) => q.eq("videoId", note.videoId))
        .unique();

      if (existing) {
        await ctx.db.patch(existing._id, {
          game: note.game,
          summary: note.summary,
          guideSlug: note.guideSlug,
          addonSlug: note.addonSlug,
          draft: note.draft,
          bodyMarkdown: note.bodyMarkdown,
        });
        videoNotes.push({ videoId: note.videoId, action: "patched" });
      } else {
        await ctx.db.insert("videoNotes", note);
        videoNotes.push({ videoId: note.videoId, action: "inserted" });
      }
    }

    return { guides, videoNotes };
  },
});

/**
 * Batch 4 migration: publishes the `how-we-build-our-addons` guide in Convex.
 *
 * Idempotent and non-destructive:
 * - Upserts ONLY `how-we-build-our-addons` in `guides`.
 * - Zero `ctx.db.delete(...)` calls.
 * - Zero user record changes.
 * - Leaves all 5 existing published guides untouched.
 *
 * Run against dev:  bunx convex run migrations:batch4PublishBuildAddonsGuide
 * Run against prod: bunx convex run --prod migrations:batch4PublishBuildAddonsGuide
 */
export const batch4PublishBuildAddonsGuide = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) =>
        q.eq("slug", PUBLISHED_BUILD_ADDONS_GUIDE.slug),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        title: PUBLISHED_BUILD_ADDONS_GUIDE.title,
        game: PUBLISHED_BUILD_ADDONS_GUIDE.game,
        summary: PUBLISHED_BUILD_ADDONS_GUIDE.summary,
        topic: PUBLISHED_BUILD_ADDONS_GUIDE.topic,
        draft: PUBLISHED_BUILD_ADDONS_GUIDE.draft,
        updatedAt: PUBLISHED_BUILD_ADDONS_GUIDE.updatedAt,
        author: PUBLISHED_BUILD_ADDONS_GUIDE.author,
        readingTime: PUBLISHED_BUILD_ADDONS_GUIDE.readingTime,
        videoId: PUBLISHED_BUILD_ADDONS_GUIDE.videoId,
        relatedAddonSlugs: PUBLISHED_BUILD_ADDONS_GUIDE.relatedAddonSlugs,
        todos: PUBLISHED_BUILD_ADDONS_GUIDE.todos,
        bodyMarkdown: PUBLISHED_BUILD_ADDONS_GUIDE.bodyMarkdown,
      });
      return {
        action: "patched" as const,
        slug: PUBLISHED_BUILD_ADDONS_GUIDE.slug,
      };
    }

    await ctx.db.insert("guides", PUBLISHED_BUILD_ADDONS_GUIDE);
    return {
      action: "inserted" as const,
      slug: PUBLISHED_BUILD_ADDONS_GUIDE.slug,
    };
  },
});

/**
 * Batch 5 migration: updates `how-we-build-our-addons` in Convex with the
 * Obsidian project memory section (Step 2) and updated metadata.
 *
 * Idempotent and non-destructive:
 * - Upserts ONLY `how-we-build-our-addons` in `guides`.
 * - Zero `ctx.db.delete(...)` calls.
 * - Zero user record changes.
 * - Leaves all other guides untouched.
 *
 * Run against dev:  bunx convex run migrations:batch5UpdateBuildAddonsGuideObsidian
 * Run against prod: bunx convex run --prod migrations:batch5UpdateBuildAddonsGuideObsidian
 */
export const batch5UpdateBuildAddonsGuideObsidian = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) =>
        q.eq("slug", PUBLISHED_BUILD_ADDONS_GUIDE.slug),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        title: PUBLISHED_BUILD_ADDONS_GUIDE.title,
        game: PUBLISHED_BUILD_ADDONS_GUIDE.game,
        summary: PUBLISHED_BUILD_ADDONS_GUIDE.summary,
        topic: PUBLISHED_BUILD_ADDONS_GUIDE.topic,
        draft: PUBLISHED_BUILD_ADDONS_GUIDE.draft,
        updatedAt: PUBLISHED_BUILD_ADDONS_GUIDE.updatedAt,
        author: PUBLISHED_BUILD_ADDONS_GUIDE.author,
        readingTime: PUBLISHED_BUILD_ADDONS_GUIDE.readingTime,
        videoId: PUBLISHED_BUILD_ADDONS_GUIDE.videoId,
        relatedAddonSlugs: PUBLISHED_BUILD_ADDONS_GUIDE.relatedAddonSlugs,
        todos: PUBLISHED_BUILD_ADDONS_GUIDE.todos,
        bodyMarkdown: PUBLISHED_BUILD_ADDONS_GUIDE.bodyMarkdown,
      });
      return {
        action: "patched" as const,
        slug: PUBLISHED_BUILD_ADDONS_GUIDE.slug,
      };
    }

    await ctx.db.insert("guides", PUBLISHED_BUILD_ADDONS_GUIDE);
    return {
      action: "inserted" as const,
      slug: PUBLISHED_BUILD_ADDONS_GUIDE.slug,
    };
  },
});

/**
 * Batch 6 migration: updates `how-we-build-our-addons` in Convex to match the
 * real Wooty Portals 2.2.2 `agent-pack.zip` (`AGENTS.md`, `rules.md`,
 * `PLAYBOOK.md`, tests, and release tooling) and `updatedAt: "2026-12-16"`.
 *
 * Idempotent and non-destructive:
 * - Upserts ONLY `how-we-build-our-addons` in `guides`.
 * - Zero `ctx.db.delete(...)` calls.
 * - Zero user record changes.
 * - Leaves all other guides untouched.
 *
 * Run against dev:  bunx convex run migrations:batch6UpdateBuildAddonsGuideRealPack
 * Run against prod: bunx convex run --prod migrations:batch6UpdateBuildAddonsGuideRealPack
 */
export const batch6UpdateBuildAddonsGuideRealPack = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) =>
        q.eq("slug", PUBLISHED_BUILD_ADDONS_GUIDE.slug),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        title: PUBLISHED_BUILD_ADDONS_GUIDE.title,
        game: PUBLISHED_BUILD_ADDONS_GUIDE.game,
        summary: PUBLISHED_BUILD_ADDONS_GUIDE.summary,
        topic: PUBLISHED_BUILD_ADDONS_GUIDE.topic,
        draft: PUBLISHED_BUILD_ADDONS_GUIDE.draft,
        updatedAt: PUBLISHED_BUILD_ADDONS_GUIDE.updatedAt,
        author: PUBLISHED_BUILD_ADDONS_GUIDE.author,
        readingTime: PUBLISHED_BUILD_ADDONS_GUIDE.readingTime,
        videoId: PUBLISHED_BUILD_ADDONS_GUIDE.videoId,
        relatedAddonSlugs: PUBLISHED_BUILD_ADDONS_GUIDE.relatedAddonSlugs,
        todos: PUBLISHED_BUILD_ADDONS_GUIDE.todos,
        bodyMarkdown: PUBLISHED_BUILD_ADDONS_GUIDE.bodyMarkdown,
      });
      return {
        action: "patched" as const,
        slug: PUBLISHED_BUILD_ADDONS_GUIDE.slug,
      };
    }

    await ctx.db.insert("guides", PUBLISHED_BUILD_ADDONS_GUIDE);
    return {
      action: "inserted" as const,
      slug: PUBLISHED_BUILD_ADDONS_GUIDE.slug,
    };
  },
});

/**
 * Batch 7 migration (Phase 1): upgrades existing published guides in Convex
 * with tactical Discord OG `summary` copy, `ogChips`, and optional scannable
 * guide fields (`tldr`, `callouts`, `inGameCallout`) so Convex prod stays in
 * sync with MDX after deploy approval.
 *
 * Idempotent and non-destructive:
 * - Patches ONLY existing guide rows (inserts if missing) for the 6 published guides.
 * - Zero `ctx.db.delete(...)` calls.
 * - Zero user record changes.
 *
 * Run against dev:  bunx convex run migrations:batch7Phase1ScannableGuides
 * Run against prod: bunx convex run --prod migrations:batch7Phase1ScannableGuides
 */
export const batch7Phase1ScannableGuides = internalMutation({
  args: {},
  handler: async (ctx) => {
    const allGuides = [
      PUBLISHED_PORTALS_GUIDE,
      ...PUBLISHED_VIDEO_GUIDES_BATCH_1,
      PUBLISHED_BUILD_ADDONS_GUIDE,
    ];

    const results: Array<{ slug: string; action: "patched" | "inserted" }> = [];

    for (const guide of allGuides) {
      const existing = await ctx.db
        .query("guides")
        .withIndex("by_slug", (q) => q.eq("slug", guide.slug))
        .unique();

      const scannablePatch = {
        summary: guide.summary,
        ...("ogChips" in guide && guide.ogChips
          ? { ogChips: guide.ogChips }
          : {}),
        ...("tldr" in guide && guide.tldr ? { tldr: guide.tldr } : {}),
        ...("callouts" in guide && guide.callouts
          ? { callouts: guide.callouts }
          : {}),
        ...("inGameCallout" in guide && guide.inGameCallout
          ? { inGameCallout: guide.inGameCallout }
          : {}),
      };

      if (existing) {
        await ctx.db.patch(existing._id, scannablePatch);
        results.push({ slug: guide.slug, action: "patched" });
      } else {
        await ctx.db.insert("guides", guide);
        results.push({ slug: guide.slug, action: "inserted" });
      }
    }

    return { guides: results };
  },
});
