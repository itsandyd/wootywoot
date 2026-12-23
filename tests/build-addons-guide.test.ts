import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import { getGuideBySlug } from "../src/lib/content";
import { getGuideDownloadPack } from "../src/lib/guide-downloads";
import {
  buildGuideMetadata,
  buildGuideOgImage,
  SITE_ALTERNATE_TYPES,
  siteMetadata,
} from "../src/lib/metadata";
import { PUBLISHED_BUILD_ADDONS_GUIDE } from "../convex/lib/buildAddonsGuide";

const EXPECTED_ZIP_SIZE = 43_818;
const EXPECTED_ZIP_SHA256 =
  "dd0ee751acf6e5f8572c0a4244a4cf66671c0ba0e6928457c227d962016aba41";

const EXPECTED_PACK_FILES = [
  "AGENTS.md",
  "rules.md",
  "PLAYBOOK.md",
  "RELEASING.md",
  "README.md",
  "tests/world.lua",
  "tests/minimap_test.lua",
  "tests/whomenu_test.lua",
  "tests/trade_lockup_test.lua",
  "tools/build_release.py",
  ".github/package_check.py",
  ".github/workflows/package-check.yml",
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
    expect(fm.updatedAt).toBe("2026-12-16");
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

    // Step 2 references the real pack files and zero stale memory.md / workflow.md names
    expect(mdxGuide!.content).toContain("`AGENTS.md`");
    expect(mdxGuide!.content).toContain("`rules.md`");
    expect(mdxGuide!.content).toContain("`PLAYBOOK.md`");
    expect(mdxGuide!.content).not.toContain("memory.md");
    expect(mdxGuide!.content).not.toContain("workflow.md");
    expect(mdxGuide!.content).not.toContain("testing.md");
    expect(mdxGuide!.content).not.toContain("release.md");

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

  test("public/downloads/agent-pack.zip matches exact Wooty Portals 2.3.1 SHA-256, byte size, 12 files, and clean contents", () => {
    const zipPath = path.join(
      process.cwd(),
      "public/downloads/agent-pack.zip",
    );
    expect(existsSync(zipPath)).toBe(true);

    const bytes = readFileSync(zipPath);
    expect(bytes.byteLength).toBe(EXPECTED_ZIP_SIZE);

    const sha256 = createHash("sha256").update(bytes).digest("hex");
    expect(sha256).toBe(EXPECTED_ZIP_SHA256);

    const entries = readZipEntries(bytes);
    const entryNames = entries.map((e) => e.name);
    const fileEntries = entries.filter((e) => !e.name.endsWith("/"));

    // Clean archive layout under agent-pack/ with zero macOS junk
    for (const entryName of entryNames) {
      expect(entryName.startsWith("agent-pack/")).toBe(true);
      expect(entryName).not.toContain("__MACOSX");
      expect(entryName).not.toContain(".DS_Store");
    }

    const relativePaths = fileEntries.map((e) =>
      e.name.slice("agent-pack/".length),
    );
    expect(relativePaths).toHaveLength(12);
    expect([...relativePaths].sort()).toEqual([...EXPECTED_PACK_FILES].sort());

    const byRelPath = new Map(
      fileEntries.map((e) => [
        e.name.slice("agent-pack/".length),
        e.content.toString("utf8"),
      ]),
    );

    // Core entry points & README match expected real-pack files
    const readmeText = byRelPath.get("README.md")!;
    expect(readmeText).toContain("from the 2.3.1");
    expect(readmeText).toContain("AGENTS.md");
    expect(readmeText).toContain("rules.md");
    expect(readmeText).toContain("PLAYBOOK.md");
    expect(readmeText).toContain("RELEASING.md");
    expect(readmeText).toContain("tests/world.lua");
    expect(readmeText).toContain("tests/minimap_test.lua");
    expect(readmeText).toContain("tests/whomenu_test.lua");
    expect(readmeText).toContain("tests/trade_lockup_test.lua");
    expect(readmeText).toContain("tools/build_release.py");
    expect(readmeText).toContain(".github/package_check.py");
    expect(readmeText).toContain(".github/workflows/package-check.yml");

    const agentsText = byRelPath.get("AGENTS.md")!;
    expect(agentsText).toContain("rules.md");
    expect(agentsText).toContain("PLAYBOOK.md");
    expect(agentsText).toContain("RELEASING.md");

    const rulesText = byRelPath.get("rules.md")!;
    expect(rulesText).toContain("Keep a journal");

    const playbookText = byRelPath.get("PLAYBOOK.md")!;
    expect(playbookText).toContain("rules.md");
    expect(playbookText).toContain("RELEASING.md");

    // Zero personal home paths, secrets, or forbidden strings across every file in the zip
    for (const [relPath, text] of byRelPath.entries()) {
      expect(
        text,
        `${relPath} must not contain personal /Users/<name> paths`,
      ).not.toMatch(/\/Users\/[A-Za-z0-9._-]+/);
      if (relPath !== "tools/build_release.py") {
        expect(text, `${relPath} must not contain /Users/`).not.toContain(
          "/Users/",
        );
      }
      expect(text, `${relPath} must not contain forbidden tokens`).not.toMatch(
        /\b(SCRUB-NOTES|scrub-scan|TODO|TBD|GFG|adysart|wow-reels)\b/i,
      );
      expect(
        text.toLowerCase(),
        `${relPath} must not mention Guides for Gamers`,
      ).not.toContain("guides for gamers");
      expect(
        text.toLowerCase(),
        `${relPath} must not mention internal bots`,
      ).not.toContain("andy bot");
      expect(text, `${relPath} must not leak secret keys`).not.toMatch(
        /\b(sk_live_|sk_test_|pk_live_|whsec_|ghp_|AKIA[0-9A-Z]{16})\b/,
      );
    }
  });

  test("download pack card config exposes /downloads/agent-pack.zip and all 12 real pack files", () => {
    const pack = getGuideDownloadPack("how-we-build-our-addons");
    expect(pack).not.toBeNull();
    expect(pack!.href).toBe("/downloads/agent-pack.zip");
    expect(pack!.filename).toBe("agent-pack.zip");
    expect(pack!.description).toContain("AGENTS.md");
    expect(pack!.description).toContain("Wooty Portals");
    expect(pack!.description).toContain("2.3.1");
    expect(pack!.description).not.toContain("2.2.2");
    expect(pack!.files).toEqual([...EXPECTED_PACK_FILES]);
    expect(getGuideDownloadPack("non-existent-guide")).toBeNull();

    const serialized = JSON.stringify(pack);
    expect(serialized).not.toContain("memory.md");
    expect(serialized).not.toContain("workflow.md");
    expect(serialized).not.toContain("testing.md");
    expect(serialized).not.toContain("release.md");
    expect(serialized).not.toMatch(
      /\b(SCRUB-NOTES|scrub-scan|TODO|TBD|Guides for Gamers)\b/i,
    );

    const guidePageSource = readFileSync(
      path.join(process.cwd(), "src/app/guides/[slug]/page.tsx"),
      "utf8",
    );
    expect(guidePageSource).not.toContain("Markdown files:");
    expect(guidePageSource).toContain("Includes {downloadPack.files.length} files:");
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
    const expectedOgImage = buildGuideOgImage(
      "how-we-build-our-addons",
      "How we build our add-ons",
    );
    expect(meta.openGraph?.url).toBe("/guides/how-we-build-our-addons");
    expect(meta.openGraph?.images).toEqual([expectedOgImage]);
    expect((meta.twitter as { card?: string }).card).toBe(
      "summary_large_image",
    );
    expect((meta.twitter as { images?: unknown[] }).images).toEqual([
      expectedOgImage,
    ]);
  });

  test("batch4, batch5, and batch6 migrations are non-destructive and scoped only to how-we-build-our-addons", () => {
    const migrationsSource = readFileSync(
      path.join(process.cwd(), "convex/migrations.ts"),
      "utf8",
    );
    for (const exportName of [
      "export const batch4PublishBuildAddonsGuide",
      "export const batch5UpdateBuildAddonsGuideObsidian",
      "export const batch6UpdateBuildAddonsGuideRealPack",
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
    expect(buildPageSource).not.toMatch(/\b[56]\s+Markdown\s+files\b/i);

    const addonsCatalogSource = readFileSync(
      path.join(process.cwd(), "src/components/AddonsCatalogClient.tsx"),
      "utf8",
    );
    expect(addonsCatalogSource).toContain("/guides/how-we-build-our-addons");
  });
});
