import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { siteConfig } from "../site.config";
import {
  buildAddonMetadata,
  buildGuideMetadata,
  buildVideoMetadata,
  DEFAULT_OG_IMAGE,
  DEFAULT_TWITTER_IMAGE,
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
  test("addon and guide metadata populate OG & Twitter with the branded hero card", () => {
    const addonMeta = buildAddonMetadata({
      slug: "wooty-portals",
      title: "WoW Forever Wooty Portals",
      description: "Mage portal & food/water sales tracker.",
    });
    expect(addonMeta.openGraph?.title).toBe("WoW Forever Wooty Portals");
    expect(addonMeta.openGraph?.url).toBe("/addons/wooty-portals");
    expect(addonMeta.openGraph?.images).toEqual([DEFAULT_OG_IMAGE]);
    expect((addonMeta.twitter as { card?: string }).card).toBe(
      "summary_large_image",
    );
    expect((addonMeta.twitter as { images?: unknown[] }).images).toEqual([
      DEFAULT_TWITTER_IMAGE,
    ]);

    const guideMeta = buildGuideMetadata({
      slug: "selling-portals-with-wooty-portals",
      title: "Selling Portals in WoW Forever with Wooty Portals",
      description: "Step-by-step portal selling guide.",
      updatedAt: "2026-12-13",
    });
    expect(guideMeta.openGraph?.title).toBe(
      "Selling Portals in WoW Forever with Wooty Portals",
    );
    expect(guideMeta.openGraph?.url).toBe(
      "/guides/selling-portals-with-wooty-portals",
    );
    expect(guideMeta.openGraph?.images).toEqual([DEFAULT_OG_IMAGE]);
    expect((guideMeta.twitter as { card?: string }).card).toBe(
      "summary_large_image",
    );
    expect((guideMeta.twitter as { images?: unknown[] }).images).toEqual([
      DEFAULT_TWITTER_IMAGE,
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

describe("OpenGraph & Twitter 1200x630 hero image routes", () => {
  test("export matching 1200x630 image/png metadata", () => {
    expect(ogSize).toEqual({ width: 1200, height: 630 });
    expect(twitterSize).toEqual({ width: 1200, height: 630 });
    expect(OG_IMAGE_SIZE).toEqual({ width: 1200, height: 630 });

    expect(ogContentType).toBe("image/png");
    expect(twitterContentType).toBe("image/png");
    expect(OG_IMAGE_CONTENT_TYPE).toBe("image/png");

    expect(ogAlt).toBe(OG_IMAGE_ALT);
    expect(twitterAlt).toBe(OG_IMAGE_ALT);
    expect(ogAlt).toContain("WootyWoot.com");
    expect(ogAlt.toLowerCase()).not.toContain("guides for gamers");
  });

  test("render valid 1200x630 PNG buffers from opengraph-image and twitter-image", async () => {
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
});
