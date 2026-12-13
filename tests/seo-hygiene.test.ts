import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { siteConfig } from "../site.config";
import robots from "../src/app/robots";
import {
  buildAddonMetadata,
  buildAlternates,
  buildGuideMetadata,
  buildHomeJsonLd,
  buildVideoMetadata,
  DISALLOWED_ROBOTS_PATHS,
  NOINDEX_ROBOTS,
  serializeJsonLd,
  SITE_ALTERNATE_TYPES,
  siteMetadata,
} from "../src/lib/metadata";
import { metadata as homeMetadata } from "../src/app/page";
import { metadata as videosMetadata } from "../src/app/videos/page";
import { metadata as guidesMetadata } from "../src/app/guides/page";
import { metadata as addonsMetadata } from "../src/app/addons/page";
import { metadata as resourcesMetadata } from "../src/app/resources/page";
import { metadata as communityMetadata } from "../src/app/community/page";
import { metadata as communityBuildMetadata } from "../src/app/community/build/page";
import { metadata as aboutMetadata } from "../src/app/about/page";
import { metadata as signInMetadata } from "../src/app/sign-in/[[...sign-in]]/page";
import { metadata as signUpMetadata } from "../src/app/sign-up/[[...sign-up]]/page";
import { metadata as accountMetadata } from "../src/app/account/page";
import { metadata as adminMetadata } from "../src/app/admin/page";

function resolveCanonical(canonical: string): string {
  const resolved = new URL(canonical, siteMetadata.metadataBase!).toString();
  return canonical === "/" ? resolved : resolved.replace(/\/$/, "");
}

describe("robots.txt rules", () => {
  test("allows public site, disallows auth & admin shells, and points to sitemap.xml", () => {
    const result = robots();
    expect(result.sitemap).toBe("https://wootywoot.com/sitemap.xml");
    expect(Array.isArray(result.rules)).toBe(false);

    const rule = result.rules as {
      userAgent?: string | string[];
      allow?: string | string[];
      disallow?: string | string[];
    };
    expect(rule.userAgent).toBe("*");
    expect(rule.allow).toBe("/");
    expect(rule.disallow).toEqual([
      "/sign-in",
      "/sign-up",
      "/account",
      "/admin",
    ]);
    expect(rule.disallow).toEqual([...DISALLOWED_ROBOTS_PATHS]);
  });
});

describe("Auth & admin noindex metadata", () => {
  const noindexRoutes: Array<{
    route: string;
    filePath: string;
    metadata: Metadata;
  }> = [
    {
      route: "/sign-in",
      filePath: "src/app/sign-in/[[...sign-in]]/page.tsx",
      metadata: signInMetadata,
    },
    {
      route: "/sign-up",
      filePath: "src/app/sign-up/[[...sign-up]]/page.tsx",
      metadata: signUpMetadata,
    },
    {
      route: "/account",
      filePath: "src/app/account/page.tsx",
      metadata: accountMetadata,
    },
    {
      route: "/admin",
      filePath: "src/app/admin/page.tsx",
      metadata: adminMetadata,
    },
  ];

  test("emits noindex, nofollow, nocache on all auth and admin server pages without canonical", () => {
    expect(NOINDEX_ROBOTS).toEqual({
      index: false,
      follow: false,
      nocache: true,
    });

    for (const entry of noindexRoutes) {
      expect(entry.metadata.robots).toEqual({
        index: false,
        follow: false,
        nocache: true,
      });
      expect(entry.metadata.alternates?.canonical).toBeUndefined();

      // Must be a Server Component so Next.js renders the robots meta tag in SSR HTML
      const source = readFileSync(
        path.join(process.cwd(), entry.filePath),
        "utf8",
      );
      expect(source).not.toMatch(/^\s*["']use client["']/m);
    }
  });
});

describe("Canonical URLs across public static and detail routes", () => {
  test("root layout metadata does NOT set canonical so child routes never inherit /", () => {
    expect(siteMetadata.metadataBase?.toString()).toBe("https://wootywoot.com/");
    expect(siteMetadata.alternates?.canonical).toBeUndefined();
    expect(siteMetadata.alternates?.types).toEqual(SITE_ALTERNATE_TYPES);
  });

  test("every static public route declares its own canonical and preserves RSS alternate", () => {
    const publicStaticRoutes: Array<{
      path: string;
      expectedResolved: string;
      metadata: Metadata;
    }> = [
      {
        path: "/",
        expectedResolved: "https://wootywoot.com/",
        metadata: homeMetadata,
      },
      {
        path: "/videos",
        expectedResolved: "https://wootywoot.com/videos",
        metadata: videosMetadata,
      },
      {
        path: "/guides",
        expectedResolved: "https://wootywoot.com/guides",
        metadata: guidesMetadata,
      },
      {
        path: "/addons",
        expectedResolved: "https://wootywoot.com/addons",
        metadata: addonsMetadata,
      },
      {
        path: "/resources",
        expectedResolved: "https://wootywoot.com/resources",
        metadata: resourcesMetadata,
      },
      {
        path: "/community",
        expectedResolved: "https://wootywoot.com/community",
        metadata: communityMetadata,
      },
      {
        path: "/community/build",
        expectedResolved: "https://wootywoot.com/community/build",
        metadata: communityBuildMetadata,
      },
      {
        path: "/about",
        expectedResolved: "https://wootywoot.com/about",
        metadata: aboutMetadata,
      },
    ];

    for (const entry of publicStaticRoutes) {
      expect(entry.metadata.alternates).toEqual(buildAlternates(entry.path));
      expect(entry.metadata.alternates?.canonical).toBe(entry.path);
      expect(entry.metadata.alternates?.types).toEqual(SITE_ALTERNATE_TYPES);
      expect(resolveCanonical(entry.metadata.alternates?.canonical as string)).toBe(
        entry.expectedResolved,
      );
    }
  });

  test("dynamic detail metadata builders emit exact canonical paths resolving to wootywoot.com", () => {
    const addonMeta = buildAddonMetadata({
      slug: "wooty-portals",
      title: "WoW Forever Wooty Portals",
      description: "Mage portal & food/water sales tracker.",
    });
    expect(addonMeta.alternates?.canonical).toBe("/addons/wooty-portals");
    expect(addonMeta.alternates?.types).toEqual(SITE_ALTERNATE_TYPES);
    expect(resolveCanonical(addonMeta.alternates?.canonical as string)).toBe(
      "https://wootywoot.com/addons/wooty-portals",
    );

    const guideMeta = buildGuideMetadata({
      slug: "selling-portals-with-wooty-portals",
      title: "Selling Portals in WoW Forever with Wooty Portals",
      description: "Step-by-step portal selling guide.",
      updatedAt: "2026-12-13",
    });
    expect(guideMeta.alternates?.canonical).toBe(
      "/guides/selling-portals-with-wooty-portals",
    );
    expect(guideMeta.alternates?.types).toEqual(SITE_ALTERNATE_TYPES);
    expect(resolveCanonical(guideMeta.alternates?.canonical as string)).toBe(
      "https://wootywoot.com/guides/selling-portals-with-wooty-portals",
    );

    const videoMeta = buildVideoMetadata({
      slug: "ibn3bfULyn4",
      seoTitle: "WoW Forever — Dungeon Breakdown",
      cleanTitle: "Dungeon Breakdown",
      description: "Full breakdown of every new dungeon.",
      thumbnailUrl: "https://i2.ytimg.com/vi/ibn3bfULyn4/hqdefault.jpg",
    });
    expect(videoMeta.alternates?.canonical).toBe("/videos/ibn3bfULyn4");
    expect(videoMeta.alternates?.types).toEqual(SITE_ALTERNATE_TYPES);
    expect(resolveCanonical(videoMeta.alternates?.canonical as string)).toBe(
      "https://wootywoot.com/videos/ibn3bfULyn4",
    );
  });
});

describe("Homepage JSON-LD structured data", () => {
  test("builds valid WebSite + Organization graph with verified WootyWoot links and zero legacy branding", () => {
    const jsonLd = buildHomeJsonLd();
    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@graph"]).toHaveLength(2);

    const organization = jsonLd["@graph"].find(
      (node) => node["@type"] === "Organization",
    );
    const website = jsonLd["@graph"].find(
      (node) => node["@type"] === "WebSite",
    );

    expect(organization).toBeDefined();
    expect(website).toBeDefined();
    if (!organization || !website) {
      throw new Error("Expected Organization and WebSite nodes in JSON-LD @graph");
    }

    expect(organization.name).toBe("WootyWoot");
    expect(organization.url).toBe("https://wootywoot.com");
    expect(organization.logo).toBe("https://wootywoot.com/opengraph-image");
    expect(organization.sameAs).toEqual([
      "https://www.youtube.com/@itswootywoot",
      "https://github.com/itsandyd/wootywoot",
      siteConfig.community.discordInviteUrl,
    ]);

    expect(website.name).toBe("WootyWoot");
    expect(website.url).toBe("https://wootywoot.com");
    expect(website.publisher).toEqual({
      "@id": organization["@id"],
    });

    const lower = JSON.stringify(jsonLd).toLowerCase();
    expect(lower).not.toContain("guides for gamers");
    expect(lower).not.toMatch(/\bgfg\b/);
    expect(lower).not.toMatch(/\bowl\b/);
  });

  test("serializeJsonLd escapes '<' safely and src/app/page.tsx wires application/ld+json", () => {
    const payload = { text: "</script><script>alert(1)</script>" };
    const serialized = serializeJsonLd(payload);
    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003c/script>");
    expect(JSON.parse(serialized)).toEqual(payload);

    const homeSource = readFileSync(
      path.join(process.cwd(), "src/app/page.tsx"),
      "utf8",
    );
    expect(homeSource).toContain('type="application/ld+json"');
    expect(homeSource).toContain("buildHomeJsonLd()");
    expect(homeSource).toContain("serializeJsonLd(");
  });
});
