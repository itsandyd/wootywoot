import { describe, expect, test } from "bun:test";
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
  getVideoNoteById,
} from "../src/lib/content";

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
    expect(shortItem.isShort).toBe(true);
    expect(shortItem.cleanTitle).toBe(
      "Holy Paladin Is Getting Huge Buffs Next Week (WoW Forever)",
    );
    expect(shortItem.topics).toContain("Healers");
    expect(shortItem.views).toBe(60);

    expect(longItem.id).toBe("ibn3bfULyn4");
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

describe("MDX content & verified facts", () => {
  test("loads verified Wooty Portals & Wooty Lockpicking add-on docs", () => {
    const addons = getAllAddons();
    expect(addons.map((a) => a.frontmatter.slug)).toEqual([
      "wooty-portals",
      "wooty-lockpicking",
    ]);

    const portals = getAddonBySlug("wooty-portals");
    expect(portals?.frontmatter.version).toBe("2.1.2");
    expect(portals?.frontmatter.curseForgeId).toBe(1830078);
    expect(portals?.frontmatter.curseForgeUrl).toBe(
      "https://www.curseforge.com/wow/addons/wooty-portals",
    );
    expect(portals?.frontmatter.githubRepo).toBe("itsandyd/wooty-portals");
    expect(portals?.frontmatter.license).toBe("MIT");

    const lockpicking = getAddonBySlug("wooty-lockpicking");
    expect(lockpicking?.frontmatter.status).toBe("coming-soon");
    expect(lockpicking?.frontmatter.official).toBe(false);
    expect(lockpicking?.frontmatter.author).toBe("LJay");
    expect(lockpicking?.frontmatter.curseForgeUrl).toBeNull();
    expect(lockpicking?.frontmatter.version).toBeNull();
  });

  test("loads draft placeholder guides and video note", () => {
    const guides = getAllGuides();
    expect(guides.length).toBeGreaterThanOrEqual(2);
    for (const guide of guides) {
      expect(guide.frontmatter.draft).toBe(true);
    }

    const note = getVideoNoteById("ibn3bfULyn4");
    expect(note?.frontmatter.guideSlug).toBe("wow-forever-dungeons-overview");
  });

  test("site.config.ts holds verified brand, YouTube, and Discord links", () => {
    expect(siteConfig.brand.domain).toBe("wootywoot.com");
    expect(siteConfig.brand.mascot).toBe("troll");
    expect(siteConfig.videosSection.channelId).toBe("UChDpX4gfvDFT9qeEeaC6VMg");
    expect(siteConfig.community.discordInviteUrl).toBe(
      "https://discord.gg/kUDCVyyY2u",
    );
  });
});
