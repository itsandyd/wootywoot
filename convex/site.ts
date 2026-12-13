import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

export const getPublicBootstrap = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();

    const allGames = await ctx.db
      .query("games")
      .withIndex("by_order")
      .take(50);

    const activeGames = allGames.filter((g) => g.active);

    return {
      settings,
      games: activeGames,
      allGames,
    };
  },
});

export const listGames = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("games").withIndex("by_order").take(50);
  },
});

export const setCurrentGame = mutation({
  args: {
    gameSlug: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const game = await ctx.db
      .query("games")
      .withIndex("by_slug", (q) => q.eq("slug", args.gameSlug))
      .unique();

    if (!game) {
      throw new Error(`Game "${args.gameSlug}" not found.`);
    }

    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();

    if (!settings) {
      throw new Error("Site settings not initialized.");
    }

    await ctx.db.patch(settings._id, {
      currentGameId: game.slug,
      updatedAt: Date.now(),
    });

    return game.slug;
  },
});

export const upsertGame = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    active: v.boolean(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const slug = args.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const name = args.name.trim();

    if (!slug || !name) {
      throw new Error("Game slug and name are required.");
    }

    const existing = await ctx.db
      .query("games")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name,
        description: args.description?.trim() || undefined,
        active: args.active,
        order: args.order,
      });
      return existing._id;
    }

    return await ctx.db.insert("games", {
      slug,
      name,
      description: args.description?.trim() || undefined,
      active: args.active,
      order: args.order,
    });
  },
});

export const updateSiteSettings = mutation({
  args: {
    currentGameId: v.string(),
    heroHeadline: v.string(),
    heroSubtitle: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();

    if (!settings) {
      throw new Error("Site settings not initialized.");
    }

    await ctx.db.patch(settings._id, {
      currentGameId: args.currentGameId.trim(),
      heroHeadline: args.heroHeadline.trim(),
      heroSubtitle: args.heroSubtitle.trim(),
      updatedAt: Date.now(),
    });

    return settings._id;
  },
});
