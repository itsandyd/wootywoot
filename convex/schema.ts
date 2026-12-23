import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  siteSettings: defineTable({
    key: v.string(),
    currentGameId: v.string(),
    heroHeadline: v.string(),
    heroSubtitle: v.string(),
    youtubeChannelId: v.string(),
    youtubeChannelUrl: v.string(),
    discordInviteUrl: v.string(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  games: defineTable({
    slug: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    active: v.boolean(),
    order: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  addons: defineTable({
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
    credits: v.array(
      v.object({
        name: v.string(),
        role: v.string(),
        todo: v.optional(v.boolean()),
      }),
    ),
    highlights: v.array(v.string()),
    commands: v.array(
      v.object({
        cmd: v.string(),
        description: v.string(),
      }),
    ),
    fallbackChangelog: v.array(
      v.object({
        version: v.string(),
        date: v.string(),
        summary: v.string(),
        bullets: v.array(v.string()),
      }),
    ),
    todos: v.array(v.string()),
    relatedGuideSlugs: v.array(v.string()),
    relatedVideoIds: v.array(v.string()),
    bodyMarkdown: v.string(),
    order: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_game", ["game"])
    .index("by_order", ["order"]),

  guides: defineTable({
    slug: v.string(),
    title: v.string(),
    game: v.string(),
    summary: v.string(),
    topic: v.string(),
    draft: v.boolean(),
    updatedAt: v.string(),
    author: v.string(),
    readingTime: v.string(),
    videoId: v.optional(v.string()),
    relatedAddonSlugs: v.array(v.string()),
    todos: v.array(v.string()),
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
  })
    .index("by_slug", ["slug"])
    .index("by_game", ["game"])
    .index("by_updatedAt", ["updatedAt"])
    .index("by_draft_updatedAt", ["draft", "updatedAt"]),

  videoNotes: defineTable({
    videoId: v.string(),
    game: v.optional(v.string()),
    summary: v.string(),
    guideSlug: v.optional(v.string()),
    addonSlug: v.optional(v.string()),
    draft: v.boolean(),
    bodyMarkdown: v.string(),
  }).index("by_videoId", ["videoId"]),

  resources: defineTable({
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
  })
    .index("by_slug", ["slug"])
    .index("by_kind", ["kind", "order"])
    .index("by_game", ["game"]),

  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    username: v.optional(v.string()),
    email: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    bio: v.optional(v.string()),
    favoriteGameId: v.optional(v.string()),
    role: v.union(v.literal("member"), v.literal("admin")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_role", ["role"]),

  bookmarks: defineTable({
    userId: v.id("users"),
    itemType: v.union(
      v.literal("video"),
      v.literal("guide"),
      v.literal("addon"),
      v.literal("resource"),
    ),
    itemSlug: v.string(),
    itemTitle: v.string(),
    itemGame: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId", "createdAt"])
    .index("by_user_item", ["userId", "itemType", "itemSlug"]),

  comments: defineTable({
    userId: v.id("users"),
    authorName: v.string(),
    authorImageUrl: v.optional(v.string()),
    targetType: v.union(
      v.literal("video"),
      v.literal("guide"),
      v.literal("addon"),
    ),
    targetSlug: v.string(),
    body: v.string(),
    createdAt: v.number(),
  })
    .index("by_target", ["targetType", "targetSlug", "createdAt"])
    .index("by_user", ["userId"])
    .index("by_user_createdAt", ["userId", "createdAt"]),

  submissions: defineTable({
    userId: v.id("users"),
    submitterName: v.string(),
    kind: v.union(
      v.literal("addon"),
      v.literal("resource"),
      v.literal("guide-idea"),
    ),
    title: v.string(),
    game: v.string(),
    url: v.optional(v.string()),
    description: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
    ),
    reviewNote: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status", "createdAt"])
    .index("by_user", ["userId", "createdAt"])
    .index("by_user_status", ["userId", "status"]),
});
