import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { siteConfig } from "../site.config";
import {
  buildAddonMetadata,
  buildAddonOgImage,
  buildGuideMetadata,
  buildGuideOgImage,
  buildVideoMetadata,
  siteMetadata,
  siteViewport,
} from "../src/lib/metadata";
import {
  OG_HERO_PILLS,
  OG_HERO_TAGLINE,
  OG_IMAGE_ALT,
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  OG_THEME_COLOR,
} from "../src/lib/og-card";
import OpenGraphImage, {
  alt as ogAlt,
  contentType as ogContentType,
  size as ogSize,
} from "../src/app/opengraph-image";
import TwitterImage, {
  alt as twitterAlt,
  contentType as twitterContentType,
  size as twitterSize,
} from "../src/app/twitter-image";
import GuideOpenGraphImage, {
  contentType as guideOgContentType,
  size as guideOgSize,
} from "../src/app/guides/[slug]/opengraph-image";
import AddonOpenGraphImage, {
  contentType as addonOgContentType,
  size as addonOgSize,
} from "../src/app/addons/[slug]/opengraph-image";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function parsePngDimensions(bytes: Uint8Array): { width: number; height: number } {
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    expect(bytes[i]).toBe(PNG_SIGNATURE[i]);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    width: view.getUint32(16, false),
    height: view.getUint32(20, false),
  };
}

describe("Root metadata & Discord embed viewport", () => {
  test("sets metadataBase, summary_large_image Twitter card, themeColor, and clean Wooty branding", () => {
    expect(siteMetadata.metadataBase?.toString()).toBe(`${siteConfig.brand.url}/`);
    expect(siteMetadata.twitter).toBeDefined();
    expect(
      (siteMetadata.twitter as { card?: string }).card,
    ).toBe("summary_large_image");
    expect(siteMetadata.openGraph?.siteName).toBe(siteConfig.brand.displayName);
    expect(siteMetadata.openGraph?.url).toBe(siteConfig.brand.url);
    expect(siteViewport.themeColor).toBe(OG_THEME_COLOR);
    expect(siteViewport.themeColor).toBe("#a77bff");

    const serialized = JSON.stringify({
      siteMetadata,
      siteViewport,
      OG_IMAGE_ALT,
      OG_HERO_TAGLINE,
      OG_HERO_PILLS,
    }).toLowerCase();
    expect(serialized).not.toContain("guides for gamers");
    expect(serialized).not.toMatch(/\bgfg\b/);
    expect(serialized).not.toMatch(/\bowl\b/);
  });

  test("src/app/layout.tsx exports metadata and viewport", () => {
    const layoutSource = readFileSync(
      path.join(process.cwd(), "src/app/layout.tsx"),
      "utf8",
    );
    expect(layoutSource).toContain("export const viewport: Viewport = siteViewport");
    expect(layoutSource).toContain("export const metadata: Metadata = siteMetadata");
  });
});

describe("Detail page metadata helpers", () => {
  test("addon and guide metadata populate OG & Twitter with per-item dynamic OG image routes", () => {
    const addonMeta = buildAddonMetadata({
      slug: "wooty-portals",
      title: "WoW Forever Wooty Portals",
      description: "Mage portal & food/water sales tracker.",
    });
    const expectedAddonImage = buildAddonOgImage(
      "wooty-portals",
      "WoW Forever Wooty Portals",
    );
    expect(expectedAddonImage.url).toBe("/addons/wooty-portals/opengraph-image");
    expect(addonMeta.openGraph?.title).toBe("WoW Forever Wooty Portals");
    expect(addonMeta.openGraph?.url).toBe("/addons/wooty-portals");
    expect(addonMeta.openGraph?.images).toEqual([expectedAddonImage]);
    expect((addonMeta.twitter as { card?: string }).card).toBe(
      "summary_large_image",
    );
    expect((addonMeta.twitter as { images?: unknown[] }).images).toEqual([
      expectedAddonImage,
    ]);

    const guideMeta = buildGuideMetadata({
      slug: "blackmaw-hold-dungeon-guide",
      title: "Blackmaw Hold Dungeon Guide (Levels 55–60)",
      description:
        "Levels 55–60 Azshara dungeon (~38.7, 33.4): kill all 4 Legashi Ritualists before Bonesnout.",
      updatedAt: "2026-12-13",
    });
    const expectedGuideImage = buildGuideOgImage(
      "blackmaw-hold-dungeon-guide",
      "Blackmaw Hold Dungeon Guide (Levels 55–60)",
    );
    expect(expectedGuideImage.url).toBe(
      "/guides/blackmaw-hold-dungeon-guide/opengraph-image",
    );
    expect(guideMeta.openGraph?.title).toBe(
      "Blackmaw Hold Dungeon Guide (Levels 55–60)",
    );
    expect(guideMeta.openGraph?.url).toBe(
      "/guides/blackmaw-hold-dungeon-guide",
    );
    expect(guideMeta.openGraph?.images).toEqual([expectedGuideImage]);
    expect((guideMeta.twitter as { card?: string }).card).toBe(
      "summary_large_image",
    );
    expect((guideMeta.twitter as { images?: unknown[] }).images).toEqual([
      expectedGuideImage,
    ]);
  });

  test("video metadata uses the YouTube thumbnail for OG and Twitter large image cards", () => {
    const videoMeta = buildVideoMetadata({
      slug: "ibn3bfULyn4",
      seoTitle: "WoW Forever — Dungeon Breakdown",
      cleanTitle: "Dungeon Breakdown",
      description: "Full breakdown of every new dungeon.",
      thumbnailUrl: "https://i2.ytimg.com/vi/ibn3bfULyn4/hqdefault.jpg",
    });

    expect(videoMeta.openGraph?.url).toBe("/videos/ibn3bfULyn4");
    expect(videoMeta.openGraph?.images).toEqual([
      {
        url: "https://i2.ytimg.com/vi/ibn3bfULyn4/hqdefault.jpg",
        alt: "Dungeon Breakdown",
      },
    ]);
    expect((videoMeta.twitter as { card?: string }).card).toBe(
      "summary_large_image",
    );
    expect((videoMeta.twitter as { images?: string[] }).images).toEqual([
      "https://i2.ytimg.com/vi/ibn3bfULyn4/hqdefault.jpg",
    ]);
  });
});

describe("OpenGraph & Twitter 1200x630 image routes", () => {
  test("export matching 1200x630 image/png metadata across root, guide, and addon routes", () => {
    expect(ogSize).toEqual({ width: 1200, height: 630 });
    expect(twitterSize).toEqual({ width: 1200, height: 630 });
    expect(guideOgSize).toEqual({ width: 1200, height: 630 });
    expect(addonOgSize).toEqual({ width: 1200, height: 630 });
    expect(OG_IMAGE_SIZE).toEqual({ width: 1200, height: 630 });

    expect(ogContentType).toBe("image/png");
    expect(twitterContentType).toBe("image/png");
    expect(guideOgContentType).toBe("image/png");
    expect(addonOgContentType).toBe("image/png");
    expect(OG_IMAGE_CONTENT_TYPE).toBe("image/png");

    expect(ogAlt).toBe(OG_IMAGE_ALT);
    expect(twitterAlt).toBe(OG_IMAGE_ALT);
    expect(ogAlt).toContain("WootyWoot.com");
    expect(ogAlt.toLowerCase()).not.toContain("guides for gamers");
  });

  test("render valid 1200x630 PNG buffers from root opengraph-image and twitter-image", async () => {
    const [ogRes, twRes] = await Promise.all([OpenGraphImage(), TwitterImage()]);

    expect(ogRes.status).toBe(200);
    expect(ogRes.headers.get("content-type")).toContain("image/png");
    const ogBytes = new Uint8Array(await ogRes.arrayBuffer());
    expect(ogBytes.byteLength).toBeGreaterThan(10_000);
    expect(parsePngDimensions(ogBytes)).toEqual({ width: 1200, height: 630 });

    expect(twRes.status).toBe(200);
    expect(twRes.headers.get("content-type")).toContain("image/png");
    const twBytes = new Uint8Array(await twRes.arrayBuffer());
    expect(twBytes.byteLength).toBeGreaterThan(10_000);
    expect(parsePngDimensions(twBytes)).toEqual({ width: 1200, height: 630 });
  });

  test("render valid 1200x630 PNG buffers from per-guide and per-addon opengraph-image handlers", async () => {
    const prevConvexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    process.env.NEXT_PUBLIC_CONVEX_URL = "";

    try {
      const [blackmawRes, shapersRes, missingGuideRes, portalsRes, lockpickingRes, missingAddonRes] =
        await Promise.all([
          GuideOpenGraphImage({
            params: Promise.resolve({ slug: "blackmaw-hold-dungeon-guide" }),
          }),
          GuideOpenGraphImage({
            params: Promise.resolve({ slug: "shapers-terrace-prep-guide" }),
          }),
          GuideOpenGraphImage({
            params: Promise.resolve({ slug: "does-not-exist" }),
          }),
          AddonOpenGraphImage({
            params: Promise.resolve({ slug: "wooty-portals" }),
          }),
          AddonOpenGraphImage({
            params: Promise.resolve({ slug: "wooty-lockpicking" }),
          }),
          AddonOpenGraphImage({
            params: Promise.resolve({ slug: "does-not-exist" }),
          }),
        ]);

      for (const res of [
        blackmawRes,
        shapersRes,
        missingGuideRes,
        portalsRes,
        lockpickingRes,
        missingAddonRes,
      ]) {
        expect(res.status).toBe(200);
        expect(res.headers.get("content-type")).toContain("image/png");
        const bytes = new Uint8Array(await res.arrayBuffer());
        expect(bytes.byteLength).toBeGreaterThan(10_000);
        expect(parsePngDimensions(bytes)).toEqual({ width: 1200, height: 630 });
      }
    } finally {
      if (prevConvexUrl === undefined) {
        delete process.env.NEXT_PUBLIC_CONVEX_URL;
      } else {
        process.env.NEXT_PUBLIC_CONVEX_URL = prevConvexUrl;
      }
    }
  });
});
