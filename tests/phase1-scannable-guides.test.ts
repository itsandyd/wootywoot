import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  extractGuideSections,
  getAllGuides,
  getGuideBySlug,
  isValidGuideTopic,
  normalizeGuideTopic,
  parseGuideFrontmatter,
  slugifyHeading,
  VALID_GUIDE_TOPICS,
} from "../src/lib/content";
import {
  VALID_GUIDE_TOPICS as DATA_VALID_GUIDE_TOPICS,
  normalizeGuideTopic as dataNormalizeGuideTopic,
} from "../src/lib/data";
import { buildBreadcrumbJsonLd } from "../src/lib/metadata";
import { deriveGuideOgChips } from "../src/lib/og-card";
import { CopyCalloutCard } from "../src/components/CopyCalloutCard";
import { GuideQuickSummary } from "../src/components/GuideQuickSummary";
import {
  GUIDE_TOPIC_ORDER,
  GuidesCatalogClient,
} from "../src/components/GuidesCatalogClient";
import { VideoPlayerWithChapters } from "../src/components/VideoPlayerWithChapters";
import { PUBLISHED_BUILD_ADDONS_GUIDE } from "../convex/lib/buildAddonsGuide";
import { PUBLISHED_PORTALS_GUIDE } from "../convex/lib/portalsGuide";
import { PUBLISHED_VIDEO_GUIDES_BATCH_1 } from "../convex/lib/videoGuidesBatch1";
import { siteConfig } from "../site.config";

describe("Phase 1: Raids & Patches guide topics", () => {
  test("VALID_GUIDE_TOPICS includes Raids and Patches everywhere and normalizes cleanly", () => {
    expect(VALID_GUIDE_TOPICS).toEqual([
      "Add-ons",
      "Dungeons",
      "Raids",
      "Patches",
      "Classes",
      "Leveling",
      "PvP",
    ]);
    expect(DATA_VALID_GUIDE_TOPICS).toEqual(VALID_GUIDE_TOPICS);
    expect(GUIDE_TOPIC_ORDER).toEqual(VALID_GUIDE_TOPICS);

    expect(isValidGuideTopic("Raids")).toBe(true);
    expect(isValidGuideTopic("Patches")).toBe(true);
    expect(isValidGuideTopic("UnknownTopic")).toBe(false);

    expect(normalizeGuideTopic("Raids")).toBe("Raids");
    expect(normalizeGuideTopic("Patches")).toBe("Patches");
    expect(dataNormalizeGuideTopic("Raids")).toBe("Raids");
    expect(dataNormalizeGuideTopic("Patches")).toBe("Patches");
    expect(normalizeGuideTopic("NotARealTopic")).toBe("Add-ons");
  });

  test("GuidesCatalogClient renders Raids and Patches topic filter pills", () => {
    const guides = getAllGuides().map((g) => g.frontmatter);
    const html = renderToStaticMarkup(
      createElement(GuidesCatalogClient, {
        guides,
        games: siteConfig.games,
        showGameFilter: false,
      }),
    );

    expect(html).toContain("Filter guides by topic");
    expect(html).toContain("All topics (6)");
    for (const topic of VALID_GUIDE_TOPICS) {
      expect(html).toContain(`>${topic}<`);
    }
    expect(html).toContain(">Raids<");
    expect(html).toContain(">Patches<");
  });

  test("AdminClient and convex/content.ts accept Raids and Patches topics", () => {
    const adminSource = readFileSync(
      path.join(process.cwd(), "src/components/AdminClient.tsx"),
      "utf8",
    );
    expect(adminSource).toContain("VALID_GUIDE_TOPICS");

    const convexContentSource = readFileSync(
      path.join(process.cwd(), "convex/content.ts"),
      "utf8",
    );
    expect(convexContentSource).toContain('"Raids"');
    expect(convexContentSource).toContain('"Patches"');
  });
});

describe("Phase 1: Scannable guide frontmatter & game-neutral parsing", () => {
  test("parses optional tldr, callouts, inGameCallout, ogChips, and videoChapters cleanly", () => {
    const parsed = parseGuideFrontmatter(
      {
        slug: "sample-raid-boss",
        title: "Sample Encounter Guide",
        game: "another-game",
        summary: "Quick tactical cheat sheet.",
        topic: "Raids",
        draft: false,
        updatedAt: "2026-12-23",
        author: "Wooty",
        readingTime: "4 min read",
        tldr: ["  Keep bosses **40 yards** apart.  ", ""],
        callouts: [
          { label: "Team A", items: ["Hold left platform", " "] },
          { label: "EmptyGroup", items: [] },
          { label: "Team B", items: ["Clear adds on spawn"] },
        ],
        inGameCallout: {
          label: "Squad Briefing",
          text: "/rw Split left and right platforms, swap at 50%.",
        },
        ogChips: ["2 Phases", "40yd Split", "Squad Callout"],
        videoChapters: [
          { timestamp: "0:00", seconds: 0, label: "Setup" },
          { timestamp: "1:15", seconds: 75, label: "Phase 2" },
        ],
      },
      "sample-raid-boss",
    );

    expect(parsed.topic).toBe("Raids");
    expect(parsed.tldr).toEqual(["Keep bosses **40 yards** apart."]);
    expect(parsed.callouts).toEqual([
      { label: "Team A", items: ["Hold left platform"] },
      { label: "Team B", items: ["Clear adds on spawn"] },
    ]);
    expect(parsed.inGameCallout).toEqual({
      label: "Squad Briefing",
      text: "/rw Split left and right platforms, swap at 50%.",
    });
    expect(parsed.ogChips).toEqual(["2 Phases", "40yd Split", "Squad Callout"]);
    expect(parsed.videoChapters).toEqual([
      { timestamp: "0:00", seconds: 0, label: "Setup" },
      { timestamp: "1:15", seconds: 75, label: "Phase 2" },
    ]);
  });

  test("omits optional scannable fields cleanly when absent", () => {
    const minimal = parseGuideFrontmatter(
      {
        slug: "plain-guide",
        title: "Plain Guide",
        topic: "Patches",
        summary: "Patch breakdown.",
      },
      "plain-guide",
    );

    expect(minimal.topic).toBe("Patches");
    expect(minimal.tldr).toBeUndefined();
    expect(minimal.callouts).toBeUndefined();
    expect(minimal.inGameCallout).toBeUndefined();
    expect(minimal.ogChips).toBeUndefined();
    expect(deriveGuideOgChips(minimal).length).toBeGreaterThan(0);
  });

  test("extracts deterministic markdown section anchors matching MdxContent headings", () => {
    const sections = extractGuideSections(`
## Getting there

Some intro text.

\`\`\`md
## Not a real heading inside code block
\`\`\`

## Recommended route & trash warnings

### Subsection ignored

## All 7 bosses (second-monitor fight notes)
`);

    expect(sections).toEqual([
      { id: "getting-there", title: "Getting there" },
      {
        id: "recommended-route-and-trash-warnings",
        title: "Recommended route & trash warnings",
      },
      {
        id: "all-7-bosses-second-monitor-fight-notes",
        title: "All 7 bosses (second-monitor fight notes)",
      },
    ]);
    expect(slugifyHeading("Recommended route & trash warnings")).toBe(
      "recommended-route-and-trash-warnings",
    );
  });

  test("populated Phase 1 guides stay in exact sync between MDX and Convex seeds", () => {
    const blackmaw = getGuideBySlug("blackmaw-hold-dungeon-guide")!;
    const shapers = getGuideBySlug("shapers-terrace-prep-guide")!;
    const buildAddons = getGuideBySlug("how-we-build-our-addons")!;

    for (const guide of [blackmaw, shapers, buildAddons]) {
      expect(guide.frontmatter.tldr?.length).toBeGreaterThanOrEqual(4);
      expect(guide.frontmatter.callouts?.length).toBe(3);
      expect(guide.frontmatter.inGameCallout?.text.length).toBeGreaterThan(15);
      expect(guide.frontmatter.ogChips?.length).toBe(3);
    }

    const seedBySlug = new Map(
      [
        PUBLISHED_PORTALS_GUIDE,
        ...PUBLISHED_VIDEO_GUIDES_BATCH_1,
        PUBLISHED_BUILD_ADDONS_GUIDE,
      ].map((g) => [g.slug, g]),
    );

    for (const mdx of getAllGuides()) {
      const seed = seedBySlug.get(mdx.frontmatter.slug);
      expect(seed).toBeDefined();
      expect(seed!.summary).toBe(mdx.frontmatter.summary);
      expect("ogChips" in seed! ? seed!.ogChips : undefined).toEqual(
        mdx.frontmatter.ogChips,
      );
      expect("tldr" in seed! ? seed!.tldr : undefined).toEqual(
        mdx.frontmatter.tldr,
      );
      expect("callouts" in seed! ? seed!.callouts : undefined).toEqual(
        mdx.frontmatter.callouts,
      );
      expect("inGameCallout" in seed! ? seed!.inGameCallout : undefined).toEqual(
        mdx.frontmatter.inGameCallout,
      );
    }
  });
});

describe("Phase 1: Scannable UI components rendering", () => {
  test("GuideQuickSummary renders TL;DR, Role/Group Callouts, and Copyable Callout", () => {
    const guide = getGuideBySlug("blackmaw-hold-dungeon-guide")!;
    const html = renderToStaticMarkup(
      createElement(GuideQuickSummary, {
        tldr: guide.frontmatter.tldr,
        callouts: guide.frontmatter.callouts,
        inGameCallout: guide.frontmatter.inGameCallout,
      }),
    );

    expect(html).toContain("Quick Summary");
    expect(html).toContain("TL;DR");
    expect(html).toContain("Role &amp; Group Callouts");
    expect(html).toContain("Tank");
    expect(html).toContain("Healer");
    expect(html).toContain("DPS");
    expect(html).toContain("Party Chat Quick Briefing (/p)");
    expect(html).toContain("Copy callout");
    expect(html).toContain("/p Blackmaw Hold quick notes:");
    // Inline **bold** tokens rendered as <strong> tags, not raw asterisks
    expect(html).not.toContain("**");
    expect(html).toContain("<strong");
  });

  test("GuideQuickSummary renders nothing when optional fields are absent", () => {
    const html = renderToStaticMarkup(createElement(GuideQuickSummary, {}));
    expect(html).toBe("");
  });

  test("CopyCalloutCard uses default label when omitted", () => {
    const html = renderToStaticMarkup(
      createElement(CopyCalloutCard, { text: "/rw Stack on skull" }),
    );
    expect(html).toContain("Copyable In-Game Callout");
    expect(html).toContain("/rw Stack on skull");
    expect(html).toContain("Copy callout");
  });

  test("VideoPlayerWithChapters renders desktop sidebar for video chapters and guide sections", () => {
    const chaptersHtml = renderToStaticMarkup(
      createElement(VideoPlayerWithChapters, {
        videoId: "ibn3bfULyn4",
        title: "Every New Dungeon",
        chapters: [
          { timestamp: "0:00", seconds: 0, label: "Intro" },
          { timestamp: "1:35", seconds: 95, label: "Blackmaw Hold" },
        ],
        layout: "sidebar",
        videoPageHref: "/videos/ibn3bfULyn4",
      }),
    );

    expect(chaptersHtml).toContain("Video chapters");
    expect(chaptersHtml).toContain("0:00");
    expect(chaptersHtml).toContain("1:35");
    expect(chaptersHtml).toContain("Blackmaw Hold");
    expect(chaptersHtml).toContain("Open full video page");
    expect(chaptersHtml).toContain("lg:grid-cols-12");

    const sectionsHtml = renderToStaticMarkup(
      createElement(VideoPlayerWithChapters, {
        videoId: "jFmMSxIntDc",
        title: "Blackmaw Hold",
        chapters: [],
        sections: [
          { id: "getting-there", title: "Getting there" },
          { id: "all-7-bosses", title: "All 7 bosses" },
        ],
        layout: "sidebar",
        youtubeUrl: "https://www.youtube.com/watch?v=jFmMSxIntDc",
      }),
    );

    expect(sectionsHtml).toContain("Guide chapters");
    expect(sectionsHtml).toContain('href="#getting-there"');
    expect(sectionsHtml).toContain('href="#all-7-bosses"');
  });
});

describe("Phase 1: ISR, BreadcrumbList JSON-LD, Proxy & Convex migration safety", () => {
  test("buildBreadcrumbJsonLd emits valid schema.org BreadcrumbList items", () => {
    const breadcrumb = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Guides", path: "/guides" },
      {
        name: "Blackmaw Hold Dungeon Guide (Levels 55–60)",
        path: "/guides/blackmaw-hold-dungeon-guide",
      },
    ]);

    expect(breadcrumb["@context"]).toBe("https://schema.org");
    expect(breadcrumb["@type"]).toBe("BreadcrumbList");
    expect(breadcrumb.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://wootywoot.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Guides",
        item: "https://wootywoot.com/guides",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Blackmaw Hold Dungeon Guide (Levels 55–60)",
        item: "https://wootywoot.com/guides/blackmaw-hold-dungeon-guide",
      },
    ]);
  });

  test("guide, video, and addon detail pages use ISR (revalidate = 300) and emit BreadcrumbList JSON-LD", () => {
    const detailPages = [
      {
        file: "src/app/guides/[slug]/page.tsx",
        existingType: "Article",
      },
      {
        file: "src/app/addons/[slug]/page.tsx",
        existingType: "SoftwareApplication",
      },
      {
        file: "src/app/videos/[slug]/page.tsx",
        existingType: "VideoObject",
      },
    ];

    for (const entry of detailPages) {
      const source = readFileSync(path.join(process.cwd(), entry.file), "utf8");
      expect(source).toContain("export const revalidate = 300;");
      expect(source).not.toContain('dynamic = "force-dynamic"');
      expect(source).toContain(`"@type": "${entry.existingType}"`);
      expect(source).toContain("buildBreadcrumbJsonLd(");
      expect(source).toContain("serializeJsonLd(");
    }
  });

  test("src/proxy.ts skips Clerk middleware for nested opengraph-image and twitter-image routes", () => {
    const proxySource = readFileSync(
      path.join(process.cwd(), "src/proxy.ts"),
      "utf8",
    );
    expect(proxySource).toContain("[^?]*opengraph-image");
    expect(proxySource).toContain("[^?]*twitter-image");
  });

  test("batch7Phase1ScannableGuides migration is non-destructive and touches only guides", () => {
    const migrationsSource = readFileSync(
      path.join(process.cwd(), "convex/migrations.ts"),
      "utf8",
    );
    const start = migrationsSource.indexOf(
      "export const batch7Phase1ScannableGuides",
    );
    expect(start).toBeGreaterThan(-1);
    const body = migrationsSource.slice(start);
    expect(body).not.toContain("ctx.db.delete");
    expect(body).not.toContain('"users"');
    expect(body).toContain('ctx.db.patch(existing._id');
    expect(body).toContain("scannablePatch");
  });
});
