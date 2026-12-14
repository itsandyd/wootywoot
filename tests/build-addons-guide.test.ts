import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getGuideBySlug } from "../src/lib/content";
import { getGuideDownloadPack } from "../src/lib/guide-downloads";
import {
  buildGuideMetadata,
  DEFAULT_OG_IMAGE,
  DEFAULT_TWITTER_IMAGE,
  SITE_ALTERNATE_TYPES,
  siteMetadata,
} from "../src/lib/metadata";
import { PUBLISHED_BUILD_ADDONS_GUIDE } from "../convex/lib/buildAddonsGuide";

const EXPECTED_PACK_FILES = [
  "AGENTS.md",
  "workflow.md",
  "testing.md",
  "release.md",
  "rules.md",
] as const;

/**
 * Minimal ZIP Central Directory reader (standard PKZIP spec) so tests run
 * purely in Bun/Node without shelling out to OS unzip binaries.
 */
function listZipEntries(buffer: Buffer): string[] {
  // Locate End of Central Directory record (0x06054b50) from end of file
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65_557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid ZIP archive: EOCD signature not found");
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const centralDirOffset = buffer.readUInt32LE(eocdOffset + 16);

  const entries: string[] = [];
  let cursor = centralDirOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error("Invalid ZIP Central Directory header");
    }
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const name = buffer
      .subarray(cursor + 46, cursor + 46 + nameLen)
      .toString("utf8");
    entries.push(name);
    cursor += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

describe("How we build our add-ons guide & agent-pack.zip", () => {
  test("loads how-we-build-our-addons cleanly and stays in exact sync with Convex seed/migration payload", () => {
    const mdxGuide = getGuideBySlug("how-we-build-our-addons");
    expect(mdxGuide).not.toBeNull();

    const fm = mdxGuide!.frontmatter;
    expect(fm.slug).toBe("how-we-build-our-addons");
    expect(fm.title).toBe("How we build our add-ons");
    expect(fm.topic).toBe("Add-ons");
    expect(fm.game).toBe("wow-forever");
    expect(fm.author).toBe("Wooty");
    expect(fm.draft).toBe(false);
    expect(fm.updatedAt).toBe("2026-12-14");
    expect(fm.readingTime).toBe("4 min read");
    expect(fm.videoId).toBeNull();
    expect(fm.relatedAddonSlugs).toEqual(["wooty-portals"]);
    expect(fm.todos).toEqual([]);

    // Avoid duplicate H1 since the guide page header renders <h1>
    expect(mdxGuide!.content).not.toMatch(/^#\s+/m);

    // Points to the static zip download path, not a broken relative link
    expect(mdxGuide!.content).toContain("[agent pack](/downloads/agent-pack.zip)");
    expect(mdxGuide!.content).not.toContain("(agent-pack.zip)");

    // Exact sync with Convex shared module
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.slug).toBe(fm.slug);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.title).toBe(fm.title);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.game).toBe(fm.game);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.summary).toBe(fm.summary);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.topic).toBe(fm.topic);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.draft).toBe(false);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.updatedAt).toBe(fm.updatedAt);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.author).toBe(fm.author);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.readingTime).toBe(fm.readingTime);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.videoId).toBeUndefined();
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.relatedAddonSlugs).toEqual(
      fm.relatedAddonSlugs,
    );
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.todos).toEqual([]);
    expect(PUBLISHED_BUILD_ADDONS_GUIDE.bodyMarkdown.trim()).toBe(
      mdxGuide!.content.trim(),
    );

    // Zero internal / legacy / placeholder strings
    const serialized = `${fm.title}\n${fm.summary}\n${mdxGuide!.content}`;
    expect(serialized).not.toMatch(
      /\b(SCRUB-NOTES|scrub-scan|TODO|TBD|draft|placeholder|GFG|owl)\b/i,
    );
    expect(serialized.toLowerCase()).not.toContain("guides for gamers");
  });

  test("public/downloads/agent-pack.zip exists and contains the exact 5 expected Markdown files", () => {
    const zipPath = path.join(
      process.cwd(),
      "public/downloads/agent-pack.zip",
    );
    expect(existsSync(zipPath)).toBe(true);

    const bytes = readFileSync(zipPath);
    expect(bytes.byteLength).toBeGreaterThan(1000);

    const entries = listZipEntries(bytes);
    const fileEntries = entries.filter((name) => !name.endsWith("/"));
    const basenames = fileEntries.map((name) => path.posix.basename(name));

    expect(basenames.sort()).toEqual([...EXPECTED_PACK_FILES].sort());
    expect(entries.join("\n")).not.toMatch(/SCRUB-NOTES|scrub-scan/i);
  });

  test("download pack card config exposes /downloads/agent-pack.zip and all 5 Markdown files", () => {
    const pack = getGuideDownloadPack("how-we-build-our-addons");
    expect(pack).not.toBeNull();
    expect(pack!.href).toBe("/downloads/agent-pack.zip");
    expect(pack!.filename).toBe("agent-pack.zip");
    expect(pack!.description).toContain("AGENTS.md");
    expect(pack!.files).toEqual([...EXPECTED_PACK_FILES]);
    expect(getGuideDownloadPack("non-existent-guide")).toBeNull();

    const serialized = JSON.stringify(pack);
    expect(serialized).not.toMatch(
      /\b(SCRUB-NOTES|scrub-scan|TODO|TBD|Guides for Gamers)\b/i,
    );
  });

  test("canonical and OG/Twitter metadata resolve cleanly for /guides/how-we-build-our-addons", () => {
    const mdxGuide = getGuideBySlug("how-we-build-our-addons")!;
    const meta = buildGuideMetadata({
      slug: mdxGuide.frontmatter.slug,
      title: mdxGuide.frontmatter.title,
      description: mdxGuide.frontmatter.summary,
      updatedAt: mdxGuide.frontmatter.updatedAt,
    });

    expect(meta.title).toBe("How we build our add-ons");
    expect(meta.alternates?.canonical).toBe("/guides/how-we-build-our-addons");
    expect(meta.alternates?.types).toEqual(SITE_ALTERNATE_TYPES);
    const resolvedCanonical = new URL(
      meta.alternates?.canonical as string,
      siteMetadata.metadataBase!,
    ).toString();
    expect(resolvedCanonical).toBe(
      "https://wootywoot.com/guides/how-we-build-our-addons",
    );
    expect(meta.openGraph?.url).toBe("/guides/how-we-build-our-addons");
    expect(meta.openGraph?.images).toEqual([DEFAULT_OG_IMAGE]);
    expect((meta.twitter as { card?: string }).card).toBe(
      "summary_large_image",
    );
    expect((meta.twitter as { images?: unknown[] }).images).toEqual([
      DEFAULT_TWITTER_IMAGE,
    ]);
  });

  test("batch4PublishBuildAddonsGuide migration is non-destructive and scoped only to how-we-build-our-addons", () => {
    const migrationsSource = readFileSync(
      path.join(process.cwd(), "convex/migrations.ts"),
      "utf8",
    );
    const batch4Start = migrationsSource.indexOf(
      "export const batch4PublishBuildAddonsGuide",
    );
    expect(batch4Start).toBeGreaterThan(-1);
    const batch4Body = migrationsSource.slice(batch4Start);

    expect(batch4Body).not.toContain("ctx.db.delete");
    expect(batch4Body).not.toContain('"users"');
    expect(batch4Body).not.toContain("PUBLISHED_PORTALS_GUIDE");
    expect(batch4Body).not.toContain("PUBLISHED_VIDEO_GUIDES_BATCH_1");
    expect(batch4Body).toContain("PUBLISHED_BUILD_ADDONS_GUIDE");
  });

  test("Clerk middleware excludes .zip downloads and site pages link to the new guide", () => {
    const proxySource = readFileSync(
      path.join(process.cwd(), "src/proxy.ts"),
      "utf8",
    );
    expect(proxySource).toContain("zip");

    const buildPageSource = readFileSync(
      path.join(process.cwd(), "src/app/community/build/page.tsx"),
      "utf8",
    );
    expect(buildPageSource).toContain("/guides/how-we-build-our-addons");
    expect(buildPageSource).toContain("/downloads/agent-pack.zip");

    const addonsCatalogSource = readFileSync(
      path.join(process.cwd(), "src/components/AddonsCatalogClient.tsx"),
      "utf8",
    );
    expect(addonsCatalogSource).toContain("/guides/how-we-build-our-addons");
  });
});
