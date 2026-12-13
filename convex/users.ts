import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getCurrentUserRecord,
  isEmailConfiguredAdmin,
  requireUser,
} from "./lib/auth";

export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUserRecord(ctx);
  },
});

export const upsertCurrentUser = mutation({
  args: {
    name: v.optional(v.string()),
    username: v.optional(v.string()),
    email: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated.");
    }

    const clerkId = identity.subject;
    const email = args.email ?? identity.email ?? undefined;
    const resolvedName =
      args.name?.trim() ||
      identity.name?.trim() ||
      args.username?.trim() ||
      identity.nickname?.trim() ||
      "Wooty Member";
    const imageUrl = args.imageUrl ?? identity.pictureUrl ?? undefined;
    const now = Date.now();

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
      .unique();

    const shouldBeAdmin = isEmailConfiguredAdmin(email);

    if (existing) {
      const nextRole = shouldBeAdmin ? "admin" : existing.role;
      await ctx.db.patch(existing._id, {
        email: email ?? existing.email,
        imageUrl: imageUrl ?? existing.imageUrl,
        role: nextRole,
        updatedAt: now,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId,
      name: resolvedName,
      username: args.username ?? identity.nickname ?? undefined,
      email,
      imageUrl,
      bio: undefined,
      favoriteGameId: undefined,
      role: shouldBeAdmin ? "admin" : "member",
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateProfile = mutation({
  args: {
    name: v.string(),
    username: v.optional(v.string()),
    bio: v.optional(v.string()),
    favoriteGameId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const trimmedName = args.name.trim();
    if (trimmedName.length < 1 || trimmedName.length > 60) {
      throw new Error("Display name must be between 1 and 60 characters.");
    }

    const trimmedBio = args.bio?.trim();
    if (trimmedBio && trimmedBio.length > 300) {
      throw new Error("Bio must be 300 characters or fewer.");
    }

    await ctx.db.patch(user._id, {
      name: trimmedName,
      username: args.username?.trim() || undefined,
      bio: trimmedBio || undefined,
      favoriteGameId: args.favoriteGameId?.trim() || undefined,
      updatedAt: Date.now(),
    });

    return user._id;
  },
});

export const getMemberCount = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("users").take(500);
    return rows.length;
  },
});
