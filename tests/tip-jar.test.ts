import { afterEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  getTipJarUrl,
  hasTipJar,
  parseTipJarUrl,
  siteConfig,
} from "../site.config";
import { buildAlternates, NOINDEX_ROBOTS } from "../src/lib/metadata";
import { SiteFooter } from "../src/components/SiteFooter";
import {
  AddonSupportCard,
  shouldShowAddonSupportCard,
} from "../src/components/AddonSupportCard";
import AboutPage from "../src/app/about/page";
import TipPage, { generateMetadata as generateTipMetadata } from "../src/app/tip/page";
import sitemap from "../src/app/sitemap";

const SAMPLE_TIP_URL = "https://ko-fi.com/wootywoot-sample-preview";
const ORIGINAL_TIP_ENV = process.env.NEXT_PUBLIC_TIP_JAR_URL;

function restoreTipEnv() {
  if (ORIGINAL_TIP_ENV === undefined) {
    delete process.env.NEXT_PUBLIC_TIP_JAR_URL;
  } else {
    process.env.NEXT_PUBLIC_TIP_JAR_URL = ORIGINAL_TIP_ENV;
  }
}

afterEach(() => {
  restoreTipEnv();
});

describe("Tip Jar URL parsing & safe-by-default config", () => {
  test("defaults to null/disabled and rejects empty, whitespace, or non-https URLs", () => {
    delete process.env.NEXT_PUBLIC_TIP_JAR_URL;

    expect(siteConfig.support.providerName).toBe("Ko-fi");
    expect(siteConfig.support.tipPath).toBe("/tip");
    expect(getTipJarUrl()).toBeNull();
    expect(hasTipJar()).toBe(false);

    const invalidInputs: Array<string | null | undefined> = [
      undefined,
      null,
      "",
      "   ",
      "http://ko-fi.com/wootywoot",
      "javascript:alert(1)",
      "ko-fi.com/wootywoot",
      "https://",
      "ftp://ko-fi.com/wootywoot",
    ];

    for (const input of invalidInputs) {
      expect(parseTipJarUrl(input)).toBeNull();
      expect(getTipJarUrl(input)).toBeNull();
      expect(hasTipJar(input)).toBe(false);
    }
  });

  test("accepts and trims valid https:// URLs", () => {
    expect(parseTipJarUrl(`  ${SAMPLE_TIP_URL}  `)).toBe(SAMPLE_TIP_URL);

    process.env.NEXT_PUBLIC_TIP_JAR_URL = ` ${SAMPLE_TIP_URL} `;
    expect(getTipJarUrl()).toBe(SAMPLE_TIP_URL);
    expect(hasTipJar()).toBe(true);
  });
});

describe("Empty-setting behavior (default live-safe state)", () => {
  test("hides all Tip Jar links across footer, About, and official add-on sidebar", () => {
    delete process.env.NEXT_PUBLIC_TIP_JAR_URL;

    const footerHtml = renderToStaticMarkup(createElement(SiteFooter));
    expect(footerHtml).not.toContain('href="/tip"');
    expect(footerHtml).not.toContain("Tip Jar");

    const aboutHtml = renderToStaticMarkup(createElement(AboutPage));
    expect(aboutHtml).not.toContain('href="/tip"');
    expect(aboutHtml).not.toContain("Tip Jar");

    const officialCardHtml = renderToStaticMarkup(
      createElement(AddonSupportCard, { official: true }),
    );
    const communityCardHtml = renderToStaticMarkup(
      createElement(AddonSupportCard, { official: false }),
    );
    expect(officialCardHtml).toBe("");
    expect(communityCardHtml).toBe("");
    expect(shouldShowAddonSupportCard(true)).toBe(false);
    expect(shouldShowAddonSupportCard(false)).toBe(false);
  });

  test("renders honest unconfigured /tip state with no external CTA and emits noindex", () => {
    delete process.env.NEXT_PUBLIC_TIP_JAR_URL;

    const meta = generateTipMetadata();
    expect(meta.robots).toEqual(NOINDEX_ROBOTS);
    expect(meta.alternates?.canonical).toBeUndefined();

    const tipHtml = renderToStaticMarkup(createElement(TipPage));
    expect(tipHtml).toContain("Tip jar isn&#x27;t live yet");
    expect(tipHtml).not.toContain("Open Tip Jar on Ko-fi");
    expect(tipHtml).not.toContain("ko-fi.com");
    expect(tipHtml).toContain("Free ways to help");
    expect(tipHtml).toContain(siteConfig.videosSection.channelUrl);
    expect(tipHtml).toContain(siteConfig.community.githubRepoUrl);
    expect(tipHtml).toContain(siteConfig.community.discordInviteUrl);
  });

  test("omits /tip from sitemap when unconfigured or invalid", async () => {
    delete process.env.NEXT_PUBLIC_TIP_JAR_URL;
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).not.toContain("https://wootywoot.com/tip");

    process.env.NEXT_PUBLIC_TIP_JAR_URL = "http://ko-fi.com/insecure";
    const entriesHttp = await sitemap();
    expect(entriesHttp.map((e) => e.url)).not.toContain(
      "https://wootywoot.com/tip",
    );
  });
});

describe("Populated-setting behavior (preview / configured state)", () => {
  test("enables /tip CTA, disclosure, canonical metadata, footer, About, and official-only add-on sidebar", () => {
    process.env.NEXT_PUBLIC_TIP_JAR_URL = SAMPLE_TIP_URL;

    const meta = generateTipMetadata();
    expect(meta.robots).toBeUndefined();
    expect(meta.alternates).toEqual(buildAlternates("/tip"));

    const tipHtml = renderToStaticMarkup(createElement(TipPage));
    expect(tipHtml).toContain(`href="${SAMPLE_TIP_URL}"`);
    expect(tipHtml).toContain('target="_blank"');
    expect(tipHtml).toContain('rel="noopener noreferrer"');
    expect(tipHtml).toContain("Open Tip Jar on Ko-fi");
    expect(tipHtml).toContain("100% free");
    expect(tipHtml).toContain("Voluntary one-time tip");
    expect(tipHtml).toContain("nothing is paywalled or unlocked");
    expect(tipHtml).toContain("Ko-fi &amp; Stripe");
    expect(tipHtml).toContain("Apple Pay");
    expect(tipHtml).toContain("Google Pay");
    expect(tipHtml).toContain("no account required");
    const decodedTipText = tipHtml
      .replace(/<[^>]+>/g, " ")
      .replace(/&#x27;/g, "'")
      .replace(/\s+/g, " ");
    expect(tipHtml).toContain(
      "Tips are optional and aren&#x27;t tax-deductible.",
    );
    expect(decodedTipText).toContain(
      "Tips are optional and aren't tax-deductible.",
    );
    expect(tipHtml).not.toMatch(/voluntary gifts/i);
    expect(decodedTipText).not.toMatch(/voluntary gifts/i);
    expect(tipHtml).toContain("Free ways to help");

    const footerHtml = renderToStaticMarkup(createElement(SiteFooter));
    expect(footerHtml).toContain('href="/tip"');
    expect(footerHtml).toContain("Tip Jar");

    const aboutHtml = renderToStaticMarkup(createElement(AboutPage));
    expect(aboutHtml).toContain('href="/tip"');
    expect(aboutHtml).toContain("Tip Jar");

    // Official add-on gets Support Wooty card; community add-on never does
    expect(shouldShowAddonSupportCard(true)).toBe(true);
    expect(shouldShowAddonSupportCard(false)).toBe(false);

    const officialCardHtml = renderToStaticMarkup(
      createElement(AddonSupportCard, { official: true }),
    );
    expect(officialCardHtml).toContain("Support Wooty");
    expect(officialCardHtml).toContain('href="/tip"');
    expect(officialCardHtml).toContain("no perks or paywalls");

    const communityCardHtml = renderToStaticMarkup(
      createElement(AddonSupportCard, { official: false }),
    );
    expect(communityCardHtml).toBe("");
  });

  test("includes /tip in sitemap when configured with valid https:// URL", async () => {
    process.env.NEXT_PUBLIC_TIP_JAR_URL = SAMPLE_TIP_URL;
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain("https://wootywoot.com/tip");
  });
});

describe("Privacy, game-neutrality, and policy guardrails", () => {
  test("contains zero in-game gold wording and zero LLC or mailing address text in public tip UI & source", () => {
    const forbiddenVisibleTerms = [
      /\bgold\b/i,
      /\bin-game\b/i,
      /\bhorde\b/i,
      /\bwootywoot on the horde\b/i,
      /\bwow forever\b/i,
      /pauseplayrepeat/i,
      /pause play repeat/i,
      /\bllc\b/i,
      /\bp\.?\s*o\.?\s*box\b/i,
      /\bmailbox\b/i,
    ];

    const forbiddenRawHtmlTerms = [
      /pauseplayrepeat/i,
      /pause play repeat/i,
      /\bp\.?\s*o\.?\s*box\b/i,
      /\bmailbox\b/i,
    ];

    // Check rendered HTML (both visible text and raw attributes) in empty and populated modes
    delete process.env.NEXT_PUBLIC_TIP_JAR_URL;
    const emptyTipHtml = renderToStaticMarkup(createElement(TipPage));

    process.env.NEXT_PUBLIC_TIP_JAR_URL = SAMPLE_TIP_URL;
    const activeTipHtml = renderToStaticMarkup(createElement(TipPage));
    const officialCardHtml = renderToStaticMarkup(
      createElement(AddonSupportCard, { official: true }),
    );

    for (const html of [emptyTipHtml, activeTipHtml, officialCardHtml]) {
      const visibleText = html.replace(/<[^>]+>/g, " ");
      for (const pattern of forbiddenVisibleTerms) {
        expect(visibleText).not.toMatch(pattern);
      }
      for (const pattern of forbiddenRawHtmlTerms) {
        expect(html).not.toMatch(pattern);
      }
    }

    // Check source files stay clean of LLC names and mailing addresses
    const publicSourceFiles = [
      "site.config.ts",
      "src/app/tip/page.tsx",
      "src/components/AddonSupportCard.tsx",
      "src/components/SiteFooter.tsx",
      "src/app/about/page.tsx",
    ];
    for (const relPath of publicSourceFiles) {
      const content = readFileSync(path.join(process.cwd(), relPath), "utf8");
      expect(content).not.toMatch(/pauseplayrepeat/i);
      expect(content).not.toMatch(/pause play repeat/i);
      expect(content).not.toMatch(/\bp\.?\s*o\.?\s*box\b/i);
    }

    // Confirm addon detail page wires official-only AddonSupportCard
    const addonDetailSource = readFileSync(
      path.join(process.cwd(), "src/app/addons/[slug]/page.tsx"),
      "utf8",
    );
    expect(addonDetailSource).toContain(
      "<AddonSupportCard official={addon.official} />",
    );
  });
});
