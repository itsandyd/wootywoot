import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getCurrentUserRecord,
  requireAdmin,
  requireUser,
} from "./lib/auth";
import {
  BOOKMARK_MAX_COUNT,
  COMMENT_HOURLY_WINDOW_MS,
  SUBMISSION_DAILY_WINDOW_MS,
  SUBMISSION_MAX_PENDING,
  checkBookmarkLimit,
  checkCommentRateLimit,
  checkSubmissionRateLimit,
  validateBookmarkInput,
  validateCommentInput,
  validateSubmissionInput,
} from "./lib/rateLimit";

export const listMyBookmarks = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserRecord(ctx);
    if (!user) return [];

    return await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(BOOKMARK_MAX_COUNT);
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

    const validated = validateBookmarkInput({
      itemSlug: args.itemSlug,
      itemTitle: args.itemTitle,
      itemGame: args.itemGame,
    });
    if (!validated.ok) {
      throw new ConvexError(validated.error);
    }

    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_item", (q) =>
        q
          .eq("userId", user._id)
          .eq("itemType", args.itemType)
          .eq("itemSlug", validated.value.itemSlug),
      )
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { saved: false };
    }

    const isAdmin = user.role === "admin";
    if (!isAdmin) {
      const existingBookmarks = await ctx.db
        .query("bookmarks")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .take(BOOKMARK_MAX_COUNT);

      const capCheck = checkBookmarkLimit({
        isAdmin,
        currentCount: existingBookmarks.length,
      });
      if (!capCheck.ok) {
        throw new ConvexError(capCheck.error);
      }
    }

    await ctx.db.insert("bookmarks", {
      userId: user._id,
      itemType: args.itemType,
      itemSlug: validated.value.itemSlug,
      itemTitle: validated.value.itemTitle,
      itemGame: validated.value.itemGame,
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

    const validated = validateCommentInput({
      targetSlug: args.targetSlug,
      body: args.body,
    });
    if (!validated.ok) {
      throw new ConvexError(validated.error);
    }

    const now = Date.now();
    const recentComments = await ctx.db
      .query("comments")
      .withIndex("by_user_createdAt", (q) =>
        q
          .eq("userId", user._id)
          .gte("createdAt", now - COMMENT_HOURLY_WINDOW_MS),
      )
      .order("desc")
      .take(25);

    const limitCheck = checkCommentRateLimit({
      isAdmin: user.role === "admin",
      now,
      targetType: args.targetType,
      targetSlug: validated.value.targetSlug,
      body: validated.value.body,
      recentComments,
    });
    if (!limitCheck.ok) {
      throw new ConvexError(limitCheck.error);
    }

    return await ctx.db.insert("comments", {
      userId: user._id,
      authorName: user.name,
      authorImageUrl: user.imageUrl,
      targetType: args.targetType,
      targetSlug: validated.value.targetSlug,
      body: validated.value.body,
      createdAt: now,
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
      throw new ConvexError("You can only remove your own comments.");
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

    const validated = validateSubmissionInput({
      title: args.title,
      game: args.game,
      url: args.url,
      description: args.description,
    });
    if (!validated.ok) {
      throw new ConvexError(validated.error);
    }

    const now = Date.now();
    const [recentSubmissions, pendingSubmissions] = await Promise.all([
      ctx.db
        .query("submissions")
        .withIndex("by_user", (q) =>
          q
            .eq("userId", user._id)
            .gte("createdAt", now - SUBMISSION_DAILY_WINDOW_MS),
        )
        .order("desc")
        .take(20),
      ctx.db
        .query("submissions")
        .withIndex("by_user_status", (q) =>
          q.eq("userId", user._id).eq("status", "pending"),
        )
        .take(SUBMISSION_MAX_PENDING + 20),
    ]);

    const limitCheck = checkSubmissionRateLimit({
      isAdmin: user.role === "admin",
      now,
      kind: args.kind,
      title: validated.value.title,
      recentSubmissions,
      pendingSubmissions,
    });
    if (!limitCheck.ok) {
      throw new ConvexError(limitCheck.error);
    }

    return await ctx.db.insert("submissions", {
      userId: user._id,
      submitterName: user.name,
      kind: args.kind,
      title: validated.value.title,
      game: validated.value.game,
      url: validated.value.url,
      description: validated.value.description,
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
    if (!item) throw new ConvexError("Submission not found.");

    await ctx.db.patch(args.submissionId, {
      status: args.status,
      reviewNote: args.reviewNote?.trim() || undefined,
      updatedAt: Date.now(),
    });
  },
});
