import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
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
  "memory.md",
  "workflow.md",
  "testing.md",
  "release.md",
  "rules.md",
] as const;

interface ZipEntry {
  name: string;
  content: Buffer;
}

/**
 * Minimal ZIP Central Directory + Local File Header reader (standard PKZIP
 * spec) so tests inspect archive layout and decompressed contents purely in
 * Bun/Node without shelling out to OS unzip binaries.
 */
function readZipEntries(buffer: Buffer): ZipEntry[] {
  // Locate End of Central Directory record (0x06054b50) from end of file
  let eocdOffset = -1;
  for (
    let i = buffer.length - 22;
    i >= Math.max(0, buffer.length - 65_557);
    i--
  ) {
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

  const entries: ZipEntry[] = [];
  let cursor = centralDirOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error("Invalid ZIP Central Directory header");
    }
    const compressionMethod = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const name = buffer
      .subarray(cursor + 46, cursor + 46 + nameLen)
      .toString("utf8");

    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error(`Invalid ZIP Local File Header for ${name}`);
    }
    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawData = buffer.subarray(dataStart, dataStart + compressedSize);

    let content: Buffer;
    if (compressionMethod === 0) {
      content = Buffer.from(rawData);
    } else if (compressionMethod === 8) {
      content = inflateRawSync(rawData);
    } else {
      throw new Error(
        `Unsupported ZIP compression method ${compressionMethod} for ${name}`,
      );
    }

    entries.push({ name, content });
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
    expect(fm.updatedAt).toBe("2026-12-15");
    expect(fm.readingTime).toBe("5 min read");
    expect(fm.videoId).toBeNull();
    expect(fm.relatedAddonSlugs).toEqual(["wooty-portals"]);
    expect(fm.todos).toEqual([]);

    // Avoid duplicate H1 since the guide page header renders <h1>
    expect(mdxGuide!.content).not.toMatch(/^#\s+/m);

    // Points to the static zip download path, not a broken relative link
    expect(mdxGuide!.content).toContain("[agent pack](/downloads/agent-pack.zip)");
    expect(mdxGuide!.content).not.toContain("(agent-pack.zip)");

    // All 9 numbered steps exist in order, including Step 2 Obsidian project memory
    for (let step = 1; step <= 9; step++) {
      expect(mdxGuide!.content).toMatch(new RegExp(`^## ${step}\\. `, "m"));
    }
    expect(mdxGuide!.content).toContain(
      "## 2. Keep project memory in an Obsidian vault",
    );
    expect(mdxGuide!.content).toContain("[Obsidian](https://obsidian.md)");
    expect(mdxGuide!.content).toContain("journal/YYYY-MM-DD.md");
    expect(mdxGuide!.content).toContain("decisions.md");
    expect(mdxGuide!.content).toContain("lessons.md");
    expect(mdxGuide!.content).toContain("memory.md");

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

    // Zero internal / legacy / personal / placeholder strings
    const serialized = `${fm.title}\n${fm.summary}\n${mdxGuide!.content}`;
    expect(serialized).not.toMatch(
      /\b(SCRUB-NOTES|scrub-scan|TODO|TBD|draft|placeholder|GFG|owl|adysart)\b/i,
    );
    expect(serialized).not.toContain("/Users/");
    expect(serialized.toLowerCase()).not.toContain("guides for gamers");
    expect(serialized.toLowerCase()).not.toContain("andy bot");
  });

  test("public/downloads/agent-pack.zip is clean, contains the exact 6 Markdown files, and includes Obsidian memory guidance", () => {
    const zipPath = path.join(
      process.cwd(),
      "public/downloads/agent-pack.zip",
    );
    expect(existsSync(zipPath)).toBe(true);

    const bytes = readFileSync(zipPath);
    expect(bytes.byteLength).toBeGreaterThan(1000);

    const entries = readZipEntries(bytes);
    const entryNames = entries.map((e) => e.name);
    const fileEntries = entries.filter((e) => !e.name.endsWith("/"));
    const basenames = fileEntries.map((e) => path.posix.basename(e.name));

    // Exact 6 Markdown files under agent-pack/ with no macOS junk
    expect(basenames.sort()).toEqual([...EXPECTED_PACK_FILES].sort());
    for (const entryName of entryNames) {
      expect(entryName.startsWith("agent-pack/")).toBe(true);
      expect(entryName).not.toContain("__MACOSX");
      expect(entryName).not.toContain(".DS_Store");
    }

    const byBasename = new Map(
      fileEntries.map((e) => [
        path.posix.basename(e.name),
        e.content.toString("utf8"),
      ]),
    );

    // Obsidian memory file & links in AGENTS.md and workflow.md
    const memoryText = byBasename.get("memory.md")!;
    expect(memoryText).toContain("Obsidian");
    expect(memoryText).toContain("https://obsidian.md");
    expect(memoryText).toContain("decisions.md");
    expect(memoryText).toContain("lessons.md");
    expect(memoryText).toContain("journal/YYYY-MM-DD.md");

    const agentsText = byBasename.get("AGENTS.md")!;
    expect(agentsText).toContain("[memory.md](memory.md)");
    expect(agentsText).toContain("Obsidian");
    expect(agentsText).toContain("notes/");

    const workflowText = byBasename.get("workflow.md")!;
    expect(workflowText).toContain("decisions.md");
    expect(workflowText).toContain("lessons.md");
    expect(workflowText).toContain("journal/YYYY-MM-DD.md");
    expect(workflowText).toContain("memory.md");

    // Zero personal paths, secrets, or forbidden strings across every file in the zip
    for (const [filename, text] of byBasename.entries()) {
      expect(text, `${filename} must not contain /Users/`).not.toContain(
        "/Users/",
      );
      expect(text, `${filename} must not contain forbidden tokens`).not.toMatch(
        /\b(SCRUB-NOTES|scrub-scan|TODO|TBD|GFG|adysart|wow-reels)\b/i,
      );
      expect(
        text.toLowerCase(),
        `${filename} must not mention Guides for Gamers`,
      ).not.toContain("guides for gamers");
      expect(
        text.toLowerCase(),
        `${filename} must not mention internal bots`,
      ).not.toContain("andy bot");
      expect(text, `${filename} must not leak secret keys`).not.toMatch(
        /\b(sk_live_|sk_test_|pk_live_|whsec_|ghp_|AKIA[0-9A-Z]{16})\b/,
      );
    }
  });

  test("download pack card config exposes /downloads/agent-pack.zip and all 6 Markdown files", () => {
    const pack = getGuideDownloadPack("how-we-build-our-addons");
    expect(pack).not.toBeNull();
    expect(pack!.href).toBe("/downloads/agent-pack.zip");
    expect(pack!.filename).toBe("agent-pack.zip");
    expect(pack!.description).toContain("AGENTS.md");
    expect(pack!.description).toContain("Obsidian");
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

  test("batch4 and batch5 migrations are non-destructive and scoped only to how-we-build-our-addons", () => {
    const migrationsSource = readFileSync(
      path.join(process.cwd(), "convex/migrations.ts"),
      "utf8",
    );
    for (const exportName of [
      "export const batch4PublishBuildAddonsGuide",
      "export const batch5UpdateBuildAddonsGuideObsidian",
    ]) {
      const start = migrationsSource.indexOf(exportName);
      expect(start).toBeGreaterThan(-1);
      const end = migrationsSource.indexOf("\n});", start);
      expect(end).toBeGreaterThan(start);
      const body = migrationsSource.slice(start, end + 4);

      expect(body).not.toContain("ctx.db.delete");
      expect(body).not.toContain('"users"');
      expect(body).not.toContain("PUBLISHED_PORTALS_GUIDE");
      expect(body).not.toContain("PUBLISHED_VIDEO_GUIDES_BATCH_1");
      expect(body).toContain("PUBLISHED_BUILD_ADDONS_GUIDE");
    }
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
