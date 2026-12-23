import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import {
  filterPublished,
  isPublished,
  stripPublicTodos,
  stripPublicTodosList,
} from "./lib/visibility";

export const listAddons = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("addons").withIndex("by_order").take(100);
    return stripPublicTodosList(filterPublished(rows));
  },
});

export const listAddonsAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("addons").withIndex("by_order").take(100);
  },
});

export const getAddonBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query("addons")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    return isPublished(doc) ? stripPublicTodos(doc) : null;
  },
});

export const getAddonBySlugAdmin = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("addons")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
  },
});

export const upsertAddon = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    game: v.string(),
    tagline: v.string(),
    status: v.union(v.literal("released"), v.literal("coming-soon")),
    draft: v.optional(v.boolean()),
    official: v.boolean(),
    logo: v.union(
      v.literal("wooty"),
      v.literal("wooty-portals"),
      v.literal("wooty-lockpicking"),
    ),
    theme: v.union(
      v.literal("wooty"),
      v.literal("portals"),
      v.literal("lockpicking"),
    ),
    version: v.optional(v.string()),
    releaseDate: v.optional(v.string()),
    gameVersion: v.optional(v.string()),
    license: v.optional(v.string()),
    curseForgeId: v.optional(v.number()),
    curseForgeUrl: v.optional(v.string()),
    githubRepo: v.optional(v.string()),
    author: v.string(),
    highlights: v.array(v.string()),
    bodyMarkdown: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const slug = args.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) throw new Error("Add-on slug is required.");

    const existing = await ctx.db
      .query("addons")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name.trim(),
        game: args.game.trim(),
        tagline: args.tagline.trim(),
        status: args.status,
        draft: args.draft ?? existing.draft ?? false,
        official: args.official,
        logo: args.logo,
        theme: args.theme,
        version: args.version?.trim() || undefined,
        releaseDate: args.releaseDate?.trim() || undefined,
        gameVersion: args.gameVersion?.trim() || undefined,
        license: args.license?.trim() || undefined,
        curseForgeId: args.curseForgeId,
        curseForgeUrl: args.curseForgeUrl?.trim() || undefined,
        githubRepo: args.githubRepo?.trim() || undefined,
        author: args.author.trim(),
        highlights: args.highlights,
        bodyMarkdown: args.bodyMarkdown,
        order: args.order,
      });
      return existing._id;
    }

    return await ctx.db.insert("addons", {
      slug,
      name: args.name.trim(),
      game: args.game.trim(),
      tagline: args.tagline.trim(),
      status: args.status,
      draft: args.draft ?? false,
      official: args.official,
      logo: args.logo,
      theme: args.theme,
      version: args.version?.trim() || undefined,
      releaseDate: args.releaseDate?.trim() || undefined,
      gameVersion: args.gameVersion?.trim() || undefined,
      license: args.license?.trim() || undefined,
      curseForgeId: args.curseForgeId,
      curseForgeUrl: args.curseForgeUrl?.trim() || undefined,
      githubRepo: args.githubRepo?.trim() || undefined,
      author: args.author.trim(),
      credits: [{ name: args.author.trim(), role: "Author" }],
      highlights: args.highlights,
      commands: [],
      fallbackChangelog: [],
      todos: [],
      relatedGuideSlugs: [],
      relatedVideoIds: [],
      bodyMarkdown: args.bodyMarkdown,
      order: args.order,
    });
  },
});

export const listGuides = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("guides")
      .withIndex("by_draft_updatedAt", (q) => q.eq("draft", false))
      .order("desc")
      .take(200);
    return stripPublicTodosList(rows);
  },
});

export const listGuidesAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("guides")
      .withIndex("by_updatedAt")
      .order("desc")
      .take(200);
  },
});

export const getGuideBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    return isPublished(doc) ? stripPublicTodos(doc) : null;
  },
});

export const getGuideBySlugAdmin = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
  },
});

const VALID_GUIDE_TOPICS = new Set([
  "Add-ons",
  "Dungeons",
  "Raids",
  "Patches",
  "Classes",
  "Leveling",
  "PvP",
]);

export const upsertGuide = mutation({
  args: {
    slug: v.string(),
    title: v.string(),
    game: v.string(),
    summary: v.string(),
    topic: v.string(),
    draft: v.boolean(),
    author: v.string(),
    readingTime: v.string(),
    videoId: v.optional(v.string()),
    bodyMarkdown: v.string(),
    tldr: v.optional(v.array(v.string())),
    callouts: v.optional(
      v.array(
        v.object({
          label: v.string(),
          items: v.array(v.string()),
        }),
      ),
    ),
    inGameCallout: v.optional(
      v.object({
        label: v.optional(v.string()),
        text: v.string(),
      }),
    ),
    ogChips: v.optional(v.array(v.string())),
    videoChapters: v.optional(
      v.array(
        v.object({
          timestamp: v.string(),
          seconds: v.number(),
          label: v.string(),
        }),
      ),
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const slug = args.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) throw new Error("Guide slug is required.");

    const rawTopic = args.topic.trim();
    const topic = VALID_GUIDE_TOPICS.has(rawTopic) ? rawTopic : "Add-ons";

    const updatedAt = new Date().toISOString().slice(0, 10);
    const existing = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        title: args.title.trim(),
        game: args.game.trim(),
        summary: args.summary.trim(),
        topic,
        draft: args.draft,
        updatedAt,
        author: args.author.trim(),
        readingTime: args.readingTime.trim(),
        videoId: args.videoId?.trim() || undefined,
        bodyMarkdown: args.bodyMarkdown,
        ...(args.tldr !== undefined ? { tldr: args.tldr } : {}),
        ...(args.callouts !== undefined ? { callouts: args.callouts } : {}),
        ...(args.inGameCallout !== undefined
          ? { inGameCallout: args.inGameCallout }
          : {}),
        ...(args.ogChips !== undefined ? { ogChips: args.ogChips } : {}),
        ...(args.videoChapters !== undefined
          ? { videoChapters: args.videoChapters }
          : {}),
      });
      return existing._id;
    }

    return await ctx.db.insert("guides", {
      slug,
      title: args.title.trim(),
      game: args.game.trim(),
      summary: args.summary.trim(),
      topic,
      draft: args.draft,
      updatedAt,
      author: args.author.trim(),
      readingTime: args.readingTime.trim(),
      videoId: args.videoId?.trim() || undefined,
      relatedAddonSlugs: [],
      todos: [],
      bodyMarkdown: args.bodyMarkdown,
      ...(args.tldr !== undefined ? { tldr: args.tldr } : {}),
      ...(args.callouts !== undefined ? { callouts: args.callouts } : {}),
      ...(args.inGameCallout !== undefined
        ? { inGameCallout: args.inGameCallout }
        : {}),
      ...(args.ogChips !== undefined ? { ogChips: args.ogChips } : {}),
      ...(args.videoChapters !== undefined
        ? { videoChapters: args.videoChapters }
        : {}),
    });
  },
});

export const listVideoNotes = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("videoNotes").take(200);
    return filterPublished(rows);
  },
});

export const listVideoNotesAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("videoNotes").take(200);
  },
});

export const getVideoNoteById = query({
  args: { videoId: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query("videoNotes")
      .withIndex("by_videoId", (q) => q.eq("videoId", args.videoId))
      .unique();
    return isPublished(doc) ? doc : null;
  },
});

export const getVideoNoteByIdAdmin = query({
  args: { videoId: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("videoNotes")
      .withIndex("by_videoId", (q) => q.eq("videoId", args.videoId))
      .unique();
  },
});

export const upsertVideoNote = mutation({
  args: {
    videoId: v.string(),
    game: v.optional(v.string()),
    summary: v.string(),
    guideSlug: v.optional(v.string()),
    addonSlug: v.optional(v.string()),
    draft: v.boolean(),
    bodyMarkdown: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const videoId = args.videoId.trim();
    if (!videoId) throw new Error("Video ID is required.");

    const existing = await ctx.db
      .query("videoNotes")
      .withIndex("by_videoId", (q) => q.eq("videoId", videoId))
      .unique();

    const payload = {
      videoId,
      game: args.game?.trim() || undefined,
      summary: args.summary.trim(),
      guideSlug: args.guideSlug?.trim() || undefined,
      addonSlug: args.addonSlug?.trim() || undefined,
      draft: args.draft,
      bodyMarkdown: args.bodyMarkdown,
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("videoNotes", payload);
  },
});

export const listResources = query({
  args: {},
  handler: async (ctx) => {
    const links = await ctx.db
      .query("resources")
      .withIndex("by_kind", (q) => q.eq("kind", "link"))
      .take(100);
    const tools = await ctx.db
      .query("resources")
      .withIndex("by_kind", (q) => q.eq("kind", "tool"))
      .take(100);
    return { links, tools };
  },
});

export const upsertResource = mutation({
  args: {
    slug: v.string(),
    kind: v.union(v.literal("link"), v.literal("tool")),
    title: v.string(),
    description: v.string(),
    href: v.optional(v.string()),
    tag: v.optional(v.string()),
    status: v.optional(v.string()),
    icon: v.optional(
      v.union(v.literal("map"), v.literal("compass"), v.literal("scroll")),
    ),
    game: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const slug = args.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) throw new Error("Resource slug is required.");

    const existing = await ctx.db
      .query("resources")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    const payload = {
      slug,
      kind: args.kind,
      title: args.title.trim(),
      description: args.description.trim(),
      href: args.href?.trim() || undefined,
      tag: args.tag?.trim() || undefined,
      status: args.status?.trim() || undefined,
      icon: args.icon,
      game: args.game.trim() || "all",
      order: args.order,
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("resources", payload);
  },
});

export const removeResource = mutation({
  args: { id: v.id("resources") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});
