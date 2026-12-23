import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { siteConfig } from "../site.config";
import {
  classifyVideoTopics,
  extractVideoChapters,
  parseYouTubeRssXml,
} from "../src/lib/youtube";
import {
  fetchYouTubeDataApiVideosStub,
  isYouTubeDataApiEnabled,
} from "../src/lib/youtube-api";
import {
  getAddonBySlug,
  getAllAddons,
  getAllGuides,
  getAllVideoNotes,
  getGuideBySlug,
  getVideoNoteById,
} from "../src/lib/content";
import {
  filterPublished,
  isPublished,
  sanitizePublicCredits,
  sanitizePublicHighlights,
  stripPublicTodos,
  stripPublicTodosList,
} from "../convex/lib/visibility";
import { PUBLISHED_PORTALS_GUIDE } from "../convex/lib/portalsGuide";
import {
  PUBLISHED_VIDEO_GUIDES_BATCH_1,
  PUBLISHED_VIDEO_NOTES_BATCH_1,
} from "../convex/lib/videoGuidesBatch1";
import { buildGuideMetadata } from "../src/lib/metadata";
import {
  formatAddonSeoTitle,
  formatVideoSeoTitle,
  getCurrentGame,
  getGameName,
  getNowPlayingLabel,
  hasMultipleGames,
  resolveVideoGameId,
  type GamesContext,
} from "../src/lib/games";

const SAMPLE_RSS = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/" xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <yt:videoId>Kgvq-6pLi7s</yt:videoId>
    <title>Holy Paladin Is Getting Huge Buffs Next Week (WoW Forever) #shorts</title>
    <link rel="alternate" href="https://www.youtube.com/shorts/Kgvq-6pLi7s"/>
    <author><name>WootyWoot</name></author>
    <published>2026-12-13T02:17:08+00:00</published>
    <media:group>
      <media:thumbnail url="https://i4.ytimg.com/vi/Kgvq-6pLi7s/hqdefault.jpg"/>
      <media:description>Holy Shock&apos;s base healing doubles next week. #Shorts</media:description>
      <media:community><media:statistics views="60"/></media:community>
    </media:group>
  </entry>
  <entry>
    <yt:videoId>ibn3bfULyn4</yt:videoId>
    <title>Every New WoW Forever Dungeon Side by Side: Levels, Bosses &amp; What Drops</title>
    <link rel="alternate" href="https://www.youtube.com/watch?v=ibn3bfULyn4"/>
    <author><name>WootyWoot</name></author>
    <published>2026-12-10T17:12:57+00:00</published>
    <media:group>
      <media:thumbnail url="https://i2.ytimg.com/vi/ibn3bfULyn4/hqdefault.jpg"/>
      <media:description>Full breakdown of every new dungeon.

Chapters
0:00 Intro
1:35 Blackmaw Hold
12:10 Shaper&apos;s Terrace</media:description>
      <media:community><media:statistics views="16"/></media:community>
    </media:group>
  </entry>
</feed>`;

describe("YouTube RSS parser", () => {
  test("parses entries, decodes entities, detects Shorts, and extracts chapters", () => {
    const items = parseYouTubeRssXml(SAMPLE_RSS);
    expect(items).toHaveLength(2);

    const [shortItem, longItem] = items;
    expect(shortItem.id).toBe("Kgvq-6pLi7s");
    expect(shortItem.game).toBe(siteConfig.currentGame);
    expect(shortItem.isShort).toBe(true);
    expect(shortItem.cleanTitle).toBe(
      "Holy Paladin Is Getting Huge Buffs Next Week (WoW Forever)",
    );
    expect(shortItem.topics).toContain("Healers");
    expect(shortItem.views).toBe(60);

    expect(longItem.id).toBe("ibn3bfULyn4");
    expect(longItem.game).toBe(siteConfig.currentGame);
    expect(longItem.isShort).toBe(false);
    expect(longItem.title).toContain("& What Drops");
    expect(longItem.topics).toContain("Dungeons");
    expect(longItem.chapters).toEqual([
      { timestamp: "0:00", seconds: 0, label: "Intro" },
      { timestamp: "1:35", seconds: 95, label: "Blackmaw Hold" },
      { timestamp: "12:10", seconds: 730, label: "Shaper's Terrace" },
    ]);
  });

  test("classifies fallback topics cleanly", () => {
    expect(classifyVideoTopics("General WoW Forever Update", "")).toEqual([
      "News",
    ]);
    expect(extractVideoChapters("No timestamps here")).toEqual([]);
  });
});

describe("YouTube Data API v3 stub", () => {
  test("stays off when YOUTUBE_API_KEY is unset", async () => {
    const prev = process.env.YOUTUBE_API_KEY;
    delete process.env.YOUTUBE_API_KEY;
    try {
      expect(isYouTubeDataApiEnabled()).toBe(false);
      expect(await fetchYouTubeDataApiVideosStub()).toBeNull();
    } finally {
      if (prev !== undefined) process.env.YOUTUBE_API_KEY = prev;
    }
  });
});

describe("Draft visibility & public copy sanitization", () => {
  test("isPublished and filterPublished exclude draft rows while keeping live and legacy rows", () => {
    const rows = [
      { slug: "live-guide", draft: false },
      { slug: "draft-guide", draft: true },
      { slug: "legacy-addon" }, // draft undefined -> published
    ];

    expect(isPublished(rows[0])).toBe(true);
    expect(isPublished(rows[1])).toBe(false);
    expect(isPublished(rows[2])).toBe(true);
    expect(isPublished(null)).toBe(false);
    expect(isPublished(undefined)).toBe(false);

    expect(filterPublished(rows).map((r) => r.slug)).toEqual([
      "live-guide",
      "legacy-addon",
    ]);
  });

  test("sanitizePublicCredits strips parenthetical TODOs and drops pure-TODO credit rows", () => {
    const cleaned = sanitizePublicCredits([
      { name: "Andrew", role: "Author & maintainer" },
      {
        name: "Khromium",
        role: "Community contributor (TODO: confirm final credit wording)",
        todo: true,
      },
      {
        name: "Community testers",
        role: "TODO: add named testers",
        todo: true,
      },
    ]);

    expect(cleaned).toEqual([
      { name: "Andrew", role: "Author & maintainer" },
      { name: "Khromium", role: "Community contributor" },
    ]);
  });

  test("sanitizePublicHighlights removes internal TODO highlight bullets", () => {
    const cleaned = sanitizePublicHighlights([
      "Rogue lockbox tracker built by community member LJay.",
      "TODO: Add verified feature bullets once LJay shares the release summary.",
    ]);

    expect(cleaned).toEqual([
      "Rogue lockbox tracker built by community member LJay.",
    ]);
  });

  test("stripPublicTodos empties todos on public docs without mutating admin source docs", () => {
    const source = {
      slug: "wooty-portals",
      todos: ["TODO: internal item 1", "TODO: internal item 2"],
    };

    const stripped = stripPublicTodos(source);
    expect(stripped.todos).toEqual([]);
    expect(source.todos).toHaveLength(2);

    const strippedList = stripPublicTodosList([source]);
    expect(strippedList).toHaveLength(1);
    expect(strippedList[0].todos).toEqual([]);
    expect(source.todos).toHaveLength(2);
  });

  test("public MDX content loaders expose all 6 published guides and 4 companion video notes cleanly", () => {
    const expectedSlugs = [
      "blackmaw-hold-dungeon-guide",
      "how-we-build-our-addons",
      "selling-portals-with-wooty-portals",
      "shapers-terrace-prep-guide",
      "wow-forever-dungeons-overview",
      "wow-forever-hunter-guide",
    ];
    const validTopics = new Set([
      "Add-ons",
      "Dungeons",
      "Raids",
      "Patches",
      "Classes",
      "Leveling",
      "PvP",
    ]);

    const publicGuides = getAllGuides();
    expect(publicGuides.map((g) => g.frontmatter.slug).sort()).toEqual(
      expectedSlugs,
    );

    const portalsGuide = getGuideBySlug("selling-portals-with-wooty-portals");
    expect(portalsGuide).not.toBeNull();
    expect(portalsGuide?.frontmatter.draft).toBe(false);
    expect(portalsGuide?.frontmatter.title).toBe(
      "Selling Portals in WoW Forever with Wooty Portals",
    );
    expect(portalsGuide?.frontmatter.author).toBe("Wooty");
    expect(portalsGuide?.frontmatter.videoId).toBeNull();
    expect(portalsGuide?.frontmatter.todos).toEqual([]);

    // Convex seed/migration portals guide stays in sync with MDX
    expect(PUBLISHED_PORTALS_GUIDE.slug).toBe(
      "selling-portals-with-wooty-portals",
    );
    expect(PUBLISHED_PORTALS_GUIDE.draft).toBe(false);
    expect(PUBLISHED_PORTALS_GUIDE.title).toBe(portalsGuide!.frontmatter.title);
    expect(PUBLISHED_PORTALS_GUIDE.author).toBe("Wooty");
    expect(PUBLISHED_PORTALS_GUIDE.videoId).toBeUndefined();

    // Every published guide passes metadata, canonical, topic, and clean-copy checks
    for (const guide of publicGuides) {
      const fm = guide.frontmatter;
      expect(fm.draft).toBe(false);
      expect(fm.author).toBe("Wooty");
      expect(fm.game).toBe("wow-forever");
      expect(validTopics.has(fm.topic)).toBe(true);
      expect(fm.readingTime).toMatch(/^\d+\s+min\s+read$/);
      expect(fm.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(fm.todos).toEqual([]);

      const meta = buildGuideMetadata({
        slug: fm.slug,
        title: fm.title,
        description: fm.summary,
        updatedAt: fm.updatedAt,
      });
      expect(meta.alternates?.canonical).toBe(`/guides/${fm.slug}`);

      const serialized = `${fm.title}\n${fm.summary}\n${fm.readingTime}\n${guide.content}`;
      expect(serialized).not.toMatch(
        /\b(TODO|TBD|draft|placeholder|GFG|owl)\b/i,
      );
      expect(serialized.toLowerCase()).not.toContain("guides for gamers");
    }

    // All 4 video-derived guides stay in exact sync between MDX and Convex seed/migration payloads
    expect(PUBLISHED_VIDEO_GUIDES_BATCH_1).toHaveLength(4);
    const expectedVideoPairings: Record<
      string,
      { videoId: string; topic: "Dungeons" | "Classes" }
    > = {
      "wow-forever-dungeons-overview": { videoId: "ibn3bfULyn4", topic: "Dungeons" },
      "wow-forever-hunter-guide": { videoId: "okiF5Nk2yKA", topic: "Classes" },
      "blackmaw-hold-dungeon-guide": { videoId: "jFmMSxIntDc", topic: "Dungeons" },
      "shapers-terrace-prep-guide": { videoId: "cAn7RA1ir1o", topic: "Dungeons" },
    };

    for (const seedGuide of PUBLISHED_VIDEO_GUIDES_BATCH_1) {
      const expected = expectedVideoPairings[seedGuide.slug];
      expect(expected).toBeDefined();
      expect(seedGuide.videoId).toBe(expected.videoId);
      expect(seedGuide.topic).toBe(expected.topic);
      expect(seedGuide.draft).toBe(false);
      expect(seedGuide.author).toBe("Wooty");
      expect(seedGuide.game).toBe("wow-forever");
      expect(seedGuide.todos).toEqual([]);

      const mdxGuide = getGuideBySlug(seedGuide.slug);
      expect(mdxGuide).not.toBeNull();
      expect(mdxGuide!.frontmatter.title).toBe(seedGuide.title);
      expect(mdxGuide!.frontmatter.summary).toBe(seedGuide.summary);
      expect(mdxGuide!.frontmatter.topic).toBe(seedGuide.topic);
      expect(mdxGuide!.frontmatter.videoId).toBe(seedGuide.videoId);
      expect(mdxGuide!.frontmatter.readingTime).toBe(seedGuide.readingTime);
      expect(mdxGuide!.frontmatter.updatedAt).toBe(seedGuide.updatedAt);
      expect(mdxGuide!.content.trim()).toBe(seedGuide.bodyMarkdown.trim());
    }

    // All 4 companion video notes load publicly and pair bidirectionally with their guides
    const publicVideoNotes = getAllVideoNotes();
    expect(publicVideoNotes).toHaveLength(4);
    expect(PUBLISHED_VIDEO_NOTES_BATCH_1).toHaveLength(4);

    for (const seedNote of PUBLISHED_VIDEO_NOTES_BATCH_1) {
      expect(seedNote.draft).toBe(false);
      expect(seedNote.game).toBe("wow-forever");

      const mdxNote = getVideoNoteById(seedNote.videoId);
      expect(mdxNote).not.toBeNull();
      expect(mdxNote!.frontmatter.draft).toBe(false);
      expect(mdxNote!.frontmatter.game).toBe("wow-forever");
      expect(mdxNote!.frontmatter.summary).toBe(seedNote.summary);
      expect(mdxNote!.frontmatter.guideSlug).toBe(seedNote.guideSlug);
      expect(mdxNote!.content.trim()).toBe(seedNote.bodyMarkdown.trim());

      const pairedGuide = getGuideBySlug(seedNote.guideSlug);
      expect(pairedGuide).not.toBeNull();
      expect(pairedGuide!.frontmatter.videoId).toBe(seedNote.videoId);

      const noteSerialized = `${seedNote.summary}\n${seedNote.bodyMarkdown}`;
      expect(noteSerialized).not.toMatch(
        /\b(TODO|TBD|draft|placeholder|GFG|owl)\b/i,
      );
      expect(noteSerialized.toLowerCase()).not.toContain("guides for gamers");
    }

    // Shaper's Terrace fact-check guard: never reintroduce the disputed "Howling Blast" spell
    const shapers = getGuideBySlug("shapers-terrace-prep-guide");
    expect(shapers?.content).not.toMatch(/howling blast/i);
  });

  test("batch3PublishVideoGuides migration is non-destructive and scoped only to the 4 video guides and 4 videoNotes", () => {
    const migrationsSource = readFileSync(
      path.join(process.cwd(), "convex/migrations.ts"),
      "utf8",
    );
    const batch3Start = migrationsSource.indexOf(
      "export const batch3PublishVideoGuides",
    );
    expect(batch3Start).toBeGreaterThan(-1);
    const batch3End = migrationsSource.indexOf("\n});", batch3Start);
    expect(batch3End).toBeGreaterThan(batch3Start);
    const batch3Body = migrationsSource.slice(batch3Start, batch3End + 4);

    expect(batch3Body).not.toContain("ctx.db.delete");
    expect(batch3Body).not.toContain('"users"');
    expect(batch3Body).not.toContain("PUBLISHED_PORTALS_GUIDE");
    expect(batch3Body).not.toContain("selling-portals-with-wooty-portals");
    expect(batch3Body).toContain("PUBLISHED_VIDEO_GUIDES_BATCH_1");
    expect(batch3Body).toContain("PUBLISHED_VIDEO_NOTES_BATCH_1");
  });
});

describe("MDX content & verified facts", () => {
  test("loads verified Wooty Portals & Wooty Lockpicking add-on docs without public TODO copy", () => {
    const addons = getAllAddons();
    expect(addons.map((a) => a.frontmatter.slug)).toEqual([
      "wooty-portals",
      "wooty-lockpicking",
    ]);

    for (const addon of addons) {
      // Internal todos stay stored for /admin
      expect(addon.frontmatter.todos.length).toBeGreaterThan(0);
      // Publicly rendered fields contain zero TODO strings
      expect(addon.content).not.toMatch(/\bTODO\b/i);
      for (const credit of addon.frontmatter.credits) {
        expect(credit.role).not.toMatch(/\bTODO\b/i);
      }
      for (const highlight of addon.frontmatter.highlights) {
        expect(highlight).not.toMatch(/\bTODO\b/i);
      }
    }

    const portals = getAddonBySlug("wooty-portals");
    expect(portals?.frontmatter.game).toBe("wow-forever");
    expect(portals?.frontmatter.version).toBe("2.1.2");
    expect(portals?.frontmatter.gameVersion).toBe("WoW Forever 1.60.1");
    expect(portals?.frontmatter.curseForgeId).toBe(1830078);
    expect(portals?.frontmatter.curseForgeUrl).toBe(
      "https://www.curseforge.com/wow/addons/wooty-portals",
    );
    expect(portals?.frontmatter.githubRepo).toBe("itsandyd/wooty-portals");
    expect(portals?.frontmatter.license).toBe("MIT");

    const lockpicking = getAddonBySlug("wooty-lockpicking");
    expect(lockpicking?.frontmatter.game).toBe("wow-forever");
    expect(lockpicking?.frontmatter.status).toBe("coming-soon");
    expect(lockpicking?.frontmatter.official).toBe(false);
    expect(lockpicking?.frontmatter.author).toBe("LJay");
    expect(lockpicking?.frontmatter.curseForgeUrl).toBeNull();
    expect(lockpicking?.frontmatter.version).toBeNull();
  });

  test("site.config.ts holds verified persona, handle URL, GitHub repo, and zero GFG copy", () => {
    expect(siteConfig.brand.domain).toBe("wootywoot.com");
    expect(siteConfig.brand.persona).toBe("Wooty from WootyWoot.com");
    expect(siteConfig.brand.mascot).toBe("troll");
    expect(siteConfig.currentGame).toBe("wow-forever");
    expect(siteConfig.games).toHaveLength(1);
    expect(siteConfig.games[0].id).toBe("wow-forever");
    expect(siteConfig.games[0].name).toBe("WoW Forever");
    expect(siteConfig.videosSection.shortLabel).toBe("WootyWoot");
    expect(siteConfig.videosSection.handle).toBe("@itswootywoot");
    expect(siteConfig.videosSection.channelId).toBe("UChDpX4gfvDFT9qeEeaC6VMg");
    expect(siteConfig.videosSection.channelUrl).toBe(
      "https://www.youtube.com/@itswootywoot",
    );
    expect(siteConfig.community.discordInviteUrl).toBe(
      "https://discord.gg/kUDCVyyY2u",
    );
    expect(siteConfig.community.githubRepoUrl).toBe(
      "https://github.com/itsandyd/wootywoot",
    );

    const serialized = JSON.stringify(siteConfig).toLowerCase();
    expect(serialized).not.toContain("guides for gamers");
    expect(serialized).not.toMatch(/\bgfg\b/);
  });
});

describe("Games data & switching currentGame", () => {
  test("default single-game config renders WoW Forever labels without multi-game mode", () => {
    expect(hasMultipleGames()).toBe(false);
    expect(getCurrentGame().id).toBe("wow-forever");
    expect(getCurrentGame().name).toBe("WoW Forever");
    expect(getNowPlayingLabel()).toBe("Now playing: WoW Forever");
    expect(formatVideoSeoTitle("Dungeon Breakdown", "wow-forever")).toBe(
      "WoW Forever — Dungeon Breakdown",
    );
    expect(formatAddonSeoTitle("Wooty Portals", "wow-forever")).toBe(
      "WoW Forever Wooty Portals",
    );
  });

  test("switching currentGame updates Now playing, RSS defaults, and SEO labels while preserving explicit overrides", () => {
    const switchedCtx: GamesContext = {
      games: [
        { id: "wow-forever", name: "WoW Forever" },
        { id: "ashes-of-creation", name: "Ashes of Creation" },
      ],
      currentGame: "ashes-of-creation",
    };

    expect(hasMultipleGames(switchedCtx)).toBe(true);
    expect(getCurrentGame(switchedCtx)).toEqual({
      id: "ashes-of-creation",
      name: "Ashes of Creation",
    });
    expect(getNowPlayingLabel(switchedCtx)).toBe(
      "Now playing: Ashes of Creation",
    );

    // Videos without a video note default to the new currentGame
    const defaultGameId = resolveVideoGameId(null, switchedCtx);
    expect(defaultGameId).toBe("ashes-of-creation");
    expect(
      formatVideoSeoTitle("Starter Guide", defaultGameId, switchedCtx),
    ).toBe("Ashes of Creation — Starter Guide");

    // RSS parser defaults un-noted entries to currentGame, but honors explicit video note overrides
    const parsed = parseYouTubeRssXml(SAMPLE_RSS, {
      defaultGame: switchedCtx.currentGame,
      gameOverrides: { ibn3bfULyn4: "wow-forever" },
    });
    const unnoted = parsed.find((v) => v.id === "Kgvq-6pLi7s");
    const noted = parsed.find((v) => v.id === "ibn3bfULyn4");

    expect(unnoted?.game).toBe("ashes-of-creation");
    expect(noted?.game).toBe("wow-forever");
    expect(
      formatVideoSeoTitle(unnoted!.cleanTitle, unnoted!.game, switchedCtx),
    ).toStartWith("Ashes of Creation — ");
    expect(
      formatVideoSeoTitle(noted!.cleanTitle, noted!.game, switchedCtx),
    ).toStartWith("WoW Forever — ");

    // Existing WoW Forever add-ons still keep their own game label
    expect(getGameName("wow-forever", switchedCtx)).toBe("WoW Forever");
    expect(
      formatAddonSeoTitle("Wooty Portals", "wow-forever", switchedCtx),
    ).toBe("WoW Forever Wooty Portals");
  });
});
