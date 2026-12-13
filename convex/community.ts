import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getCurrentUserRecord,
  requireAdmin,
  requireUser,
} from "./lib/auth";

export const listMyBookmarks = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserRecord(ctx);
    if (!user) return [];

    return await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(100);
  },
});

export const isBookmarked = query({
  args: {
    itemType: v.union(
      v.literal("video"),
      v.literal("guide"),
      v.literal("addon"),
      v.literal("resource"),
    ),
    itemSlug: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserRecord(ctx);
    if (!user) return false;

    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_item", (q) =>
        q
          .eq("userId", user._id)
          .eq("itemType", args.itemType)
          .eq("itemSlug", args.itemSlug),
      )
      .unique();

    return Boolean(existing);
  },
});

export const toggleBookmark = mutation({
  args: {
    itemType: v.union(
      v.literal("video"),
      v.literal("guide"),
      v.literal("addon"),
      v.literal("resource"),
    ),
    itemSlug: v.string(),
    itemTitle: v.string(),
    itemGame: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_item", (q) =>
        q
          .eq("userId", user._id)
          .eq("itemType", args.itemType)
          .eq("itemSlug", args.itemSlug),
      )
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { saved: false };
    }

    await ctx.db.insert("bookmarks", {
      userId: user._id,
      itemType: args.itemType,
      itemSlug: args.itemSlug,
      itemTitle: args.itemTitle.trim(),
      itemGame: args.itemGame?.trim() || undefined,
      createdAt: Date.now(),
    });

    return { saved: true };
  },
});

export const listComments = query({
  args: {
    targetType: v.union(
      v.literal("video"),
      v.literal("guide"),
      v.literal("addon"),
    ),
    targetSlug: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("comments")
      .withIndex("by_target", (q) =>
        q.eq("targetType", args.targetType).eq("targetSlug", args.targetSlug),
      )
      .order("desc")
      .take(100);
  },
});

export const addComment = mutation({
  args: {
    targetType: v.union(
      v.literal("video"),
      v.literal("guide"),
      v.literal("addon"),
    ),
    targetSlug: v.string(),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const trimmed = args.body.trim();
    if (trimmed.length < 1 || trimmed.length > 1000) {
      throw new Error("Comment must be between 1 and 1000 characters.");
    }

    return await ctx.db.insert("comments", {
      userId: user._id,
      authorName: user.name,
      authorImageUrl: user.imageUrl,
      targetType: args.targetType,
      targetSlug: args.targetSlug,
      body: trimmed,
      createdAt: Date.now(),
    });
  },
});

export const removeComment = mutation({
  args: { commentId: v.id("comments") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const comment = await ctx.db.get(args.commentId);
    if (!comment) return;

    if (comment.userId !== user._id && user.role !== "admin") {
      throw new Error("You can only remove your own comments.");
    }

    await ctx.db.delete(args.commentId);
  },
});

export const submitItem = mutation({
  args: {
    kind: v.union(
      v.literal("addon"),
      v.literal("resource"),
      v.literal("guide-idea"),
    ),
    title: v.string(),
    game: v.string(),
    url: v.optional(v.string()),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const title = args.title.trim();
    const description = args.description.trim();

    if (title.length < 2 || title.length > 120) {
      throw new Error("Title must be between 2 and 120 characters.");
    }
    if (description.length < 10 || description.length > 1500) {
      throw new Error("Description must be between 10 and 1500 characters.");
    }

    const now = Date.now();
    return await ctx.db.insert("submissions", {
      userId: user._id,
      submitterName: user.name,
      kind: args.kind,
      title,
      game: args.game.trim() || "all",
      url: args.url?.trim() || undefined,
      description,
      status: "pending",
      reviewNote: undefined,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const listMySubmissions = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserRecord(ctx);
    if (!user) return [];

    return await ctx.db
      .query("submissions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(50);
  },
});

export const listAllSubmissions = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const pending = await ctx.db
      .query("submissions")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .order("desc")
      .take(50);
    const approved = await ctx.db
      .query("submissions")
      .withIndex("by_status", (q) => q.eq("status", "approved"))
      .order("desc")
      .take(30);
    const rejected = await ctx.db
      .query("submissions")
      .withIndex("by_status", (q) => q.eq("status", "rejected"))
      .order("desc")
      .take(20);

    return [...pending, ...approved, ...rejected];
  },
});

export const reviewSubmission = mutation({
  args: {
    submissionId: v.id("submissions"),
    status: v.union(v.literal("approved"), v.literal("rejected")),
    reviewNote: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const item = await ctx.db.get(args.submissionId);
    if (!item) throw new Error("Submission not found.");

    await ctx.db.patch(args.submissionId, {
      status: args.status,
      reviewNote: args.reviewNote?.trim() || undefined,
      updatedAt: Date.now(),
    });
  },
});
