import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/site.config";
import type { AddonLogoVariant, AddonTheme, GuideFrontmatter } from "@/lib/content";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_IMAGE_CONTENT_TYPE = "image/png" as const;

export const OG_IMAGE_ALT = `${siteConfig.brand.displayName} — Videos, guides, and open-source add-ons for the games we play.`;

export const OG_THEME_COLOR = "#a77bff";

export const OG_HERO_TAGLINE =
  "Videos, guides, and open-source add-ons for the games we play.";

export const OG_HERO_PILLS = [
  { label: siteConfig.videosSection.handle, dot: "#ffcf5a" },
  { label: "Open-Source Add-ons", dot: "#69ccf0" },
  { label: "Guides", dot: "#a77bff" },
  { label: "Discord", dot: "#5fd39a" },
] as const;

type OgFontConfig = {
  name: string;
  data: Buffer;
  weight: 500 | 600 | 700;
  style: "normal";
};

let cachedFontsPromise: Promise<OgFontConfig[]> | null = null;

function loadOgFonts(): Promise<OgFontConfig[]> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = Promise.all([
      readFile(new URL("./og-fonts/Fredoka-SemiBold.ttf", import.meta.url)),
      readFile(new URL("./og-fonts/Fredoka-Bold.ttf", import.meta.url)),
      readFile(new URL("./og-fonts/Inter-Medium.ttf", import.meta.url)),
      readFile(new URL("./og-fonts/Inter-SemiBold.ttf", import.meta.url)),
    ]).then(([fredokaSemiBold, fredokaBold, interMedium, interSemiBold]) => [
      {
        name: "Fredoka",
        data: fredokaSemiBold,
        weight: 600,
        style: "normal",
      },
      {
        name: "Fredoka",
        data: fredokaBold,
        weight: 700,
        style: "normal",
      },
      {
        name: "Inter",
        data: interMedium,
        weight: 500,
        style: "normal",
      },
      {
        name: "Inter",
        data: interSemiBold,
        weight: 600,
        style: "normal",
      },
    ]);
  }
  return cachedFontsPromise;
}

function truncateAtWord(input: string, maxLength: number): string {
  const cleaned = input.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,;:\-–—]+$/, "").trimEnd()}…`;
}

const TOPIC_ACCENTS: Record<string, { dot: string; border: string; bg: string; text: string }> = {
  Dungeons: {
    dot: "#69ccf0",
    border: "rgba(105, 204, 240, 0.45)",
    bg: "rgba(105, 204, 240, 0.14)",
    text: "#c8f0ff",
  },
  Raids: {
    dot: "#ffcf5a",
    border: "rgba(255, 207, 90, 0.5)",
    bg: "rgba(255, 207, 90, 0.15)",
    text: "#ffe8a3",
  },
  Patches: {
    dot: "#5fd39a",
    border: "rgba(95, 211, 154, 0.48)",
    bg: "rgba(95, 211, 154, 0.14)",
    text: "#c5f6dd",
  },
  "Add-ons": {
    dot: "#a77bff",
    border: "rgba(167, 123, 255, 0.5)",
    bg: "rgba(167, 123, 255, 0.16)",
    text: "#e6d8ff",
  },
  Classes: {
    dot: "#ffb347",
    border: "rgba(255, 179, 71, 0.48)",
    bg: "rgba(255, 179, 71, 0.15)",
    text: "#ffe0b2",
  },
  Leveling: {
    dot: "#5fd39a",
    border: "rgba(95, 211, 154, 0.45)",
    bg: "rgba(95, 211, 154, 0.14)",
    text: "#c5f6dd",
  },
  PvP: {
    dot: "#ff7a90",
    border: "rgba(255, 122, 144, 0.48)",
    bg: "rgba(255, 122, 144, 0.15)",
    text: "#ffd1d9",
  },
};

const CHIP_DOTS = ["#ffcf5a", "#69ccf0", "#5fd39a", "#a77bff"] as const;

export function deriveGuideOgChips(
  frontmatter: Pick<
    GuideFrontmatter,
    "ogChips" | "readingTime" | "videoId" | "updatedAt" | "topic"
  >,
): string[] {
  if (frontmatter.ogChips && frontmatter.ogChips.length > 0) {
    return frontmatter.ogChips.slice(0, 3);
  }
  const chips: string[] = [];
  if (frontmatter.readingTime) chips.push(frontmatter.readingTime);
  if (frontmatter.videoId) chips.push("Paired Video");
  if (frontmatter.updatedAt) chips.push(`Updated ${frontmatter.updatedAt}`);
  return chips.slice(0, 3);
}

function renderMiniBrandMark() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <div
        style={{
          width: "46px",
          height: "46px",
          borderRadius: "13px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage:
            "radial-gradient(circle at 32% 22%, #5a40a8 0%, #1c1338 100%)",
          border: "2.5px solid #140e1c",
          boxShadow: "0 3px 0 #140e1c",
        }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 128 128"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M24 54 L42 100 L64 66 L86 100 L104 54"
            fill="none"
            stroke="#140e1c"
            strokeWidth="23"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M24 54 L42 100 L64 66 L86 100 L104 54"
            fill="none"
            stroke="#fff3d6"
            strokeWidth="15"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M64,14 Q64,30 80,30 Q64,30 64,46 Q64,30 48,30 Q64,30 64,14Z"
            fill="#ffcf5a"
            stroke="#140e1c"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div
        style={{
          display: "flex",
          fontFamily: "Fredoka",
          fontWeight: 700,
          fontSize: "24px",
          color: "#fff3d6",
          letterSpacing: "-0.01em",
        }}
      >
        {siteConfig.brand.displayName}
      </div>
    </div>
  );
}

function renderAddonBadgeSvg(logo: AddonLogoVariant) {
  if (logo === "wooty-portals") {
    return (
      <svg
        width="164"
        height="164"
        viewBox="0 0 128 128"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="64"
          cy="70"
          r="48"
          fill="#2d5fd1"
          stroke="#140e1c"
          strokeWidth="6"
        />
        <circle
          cx="64"
          cy="70"
          r="38"
          fill="#7c5ce6"
          stroke="#69ccf0"
          strokeWidth="4"
        />
        <circle cx="64" cy="70" r="18" fill="#d9ecff" opacity="0.35" />
        <path
          d="M24 54 L42 100 L64 66 L86 100 L104 54"
          fill="none"
          stroke="#140e1c"
          strokeWidth="23"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M24 54 L42 100 L64 66 L86 100 L104 54"
          fill="none"
          stroke="#fff3d6"
          strokeWidth="15"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (logo === "wooty-lockpicking") {
    return (
      <svg
        width="164"
        height="164"
        viewBox="0 0 128 128"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M38,56 V42 A26,26 0 0 1 90,42 V56"
          fill="none"
          stroke="#140e1c"
          strokeWidth="18"
        />
        <path
          d="M38,56 V42 A26,26 0 0 1 90,42 V56"
          fill="none"
          stroke="#dfe3ea"
          strokeWidth="10"
        />
        <rect
          x="20"
          y="52"
          width="88"
          height="62"
          rx="14"
          fill="#ffd84a"
          stroke="#140e1c"
          strokeWidth="5"
        />
        <path
          d="M34 66 L46 100 L64 76 L82 100 L94 66"
          fill="none"
          stroke="#3a2a06"
          strokeWidth="11"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="164"
      height="164"
      viewBox="0 0 128 128"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M24 54 L42 100 L64 66 L86 100 L104 54"
        fill="none"
        stroke="#140e1c"
        strokeWidth="23"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M24 54 L42 100 L64 66 L86 100 L104 54"
        fill="none"
        stroke="#fff3d6"
        strokeWidth="15"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M64,14 Q64,30 80,30 Q64,30 64,46 Q64,30 48,30 Q64,30 64,14Z"
        fill="#ffcf5a"
        stroke="#140e1c"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface GuideOgCardParams {
  title: string;
  gameName: string;
  topic: string;
  summary: string;
  chips: string[];
  readingTime?: string;
}

export async function createGuideOgImageResponse(
  params: GuideOgCardParams,
): Promise<ImageResponse> {
  const fonts = await loadOgFonts();
  const topicStyle = TOPIC_ACCENTS[params.topic] ?? TOPIC_ACCENTS["Add-ons"];
  const displayTitle = truncateAtWord(params.title, 76);
  const displaySummary = truncateAtWord(params.summary, 235);
  const titleFontSize =
    displayTitle.length <= 28 ? 60 : displayTitle.length <= 38 ? 52 : 45;
  const chips = params.chips.slice(0, 3);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          padding: "28px",
          backgroundColor: "#120c22",
          backgroundImage:
            "radial-gradient(circle at 16% 18%, #5a40a8 0%, #261754 46%, #160f2d 78%, #120c22 100%)",
          fontFamily: "Inter",
          color: "#fff3d6",
          overflow: "hidden",
        }}
      >
        {/* Top-right arcane glow */}
        <div
          style={{
            position: "absolute",
            top: "-200px",
            right: "-140px",
            width: "660px",
            height: "660px",
            borderRadius: "9999px",
            backgroundImage:
              "radial-gradient(circle, rgba(105, 204, 240, 0.16) 0%, rgba(167, 123, 255, 0.08) 45%, rgba(18, 12, 34, 0) 70%)",
          }}
        />

        {/* Framed Guide Card */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            borderRadius: "30px",
            border: "3px solid #140e1c",
            boxShadow:
              "inset 0 0 0 1.5px rgba(167, 123, 255, 0.34), 0 22px 54px rgba(8, 4, 18, 0.55)",
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(84, 58, 160, 0.52) 0%, rgba(28, 19, 56, 0.94) 58%, rgba(18, 12, 34, 0.98) 100%)",
            padding: "38px 48px 34px 48px",
            overflow: "hidden",
          }}
        >
          {/* Top Bar: Game + Topic Pills on left, WootyWoot mark on right */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#ffcf5a",
                  color: "#1c1338",
                  border: "2.5px solid #140e1c",
                  boxShadow: "0 3px 0 #140e1c",
                  borderRadius: "9999px",
                  padding: "7px 20px",
                  fontFamily: "Fredoka",
                  fontWeight: 700,
                  fontSize: "21px",
                  lineHeight: 1,
                }}
              >
                {params.gameName}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "9px",
                  backgroundColor: topicStyle.bg,
                  color: topicStyle.text,
                  border: `2px solid ${topicStyle.border}`,
                  borderRadius: "9999px",
                  padding: "8px 18px",
                  fontFamily: "Inter",
                  fontWeight: 600,
                  fontSize: "20px",
                  lineHeight: 1,
                }}
              >
                <div
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "9999px",
                    backgroundColor: topicStyle.dot,
                  }}
                />
                <span>{params.topic} Guide</span>
              </div>
            </div>

            {renderMiniBrandMark()}
          </div>

          {/* Center Title + Tactical Summary */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "18px",
              flex: 1,
              paddingTop: "12px",
              paddingBottom: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontFamily: "Fredoka",
                fontWeight: 700,
                fontSize: `${titleFontSize}px`,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                color: "#fff3d6",
                textShadow: "0 4px 0 #140e1c",
                maxWidth: "1020px",
              }}
            >
              {displayTitle}
            </div>

            <div
              style={{
                display: "flex",
                fontFamily: "Inter",
                fontWeight: 500,
                fontSize: "25px",
                lineHeight: 1.38,
                color: "#dfd2fa",
                maxWidth: "990px",
              }}
            >
              {displaySummary}
            </div>
          </div>

          {/* Bottom Bar: 2-3 Concise Stat/Tactic Chips */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "22px",
              borderTop: "2px solid rgba(167, 123, 255, 0.24)",
              gap: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
            >
              {chips.map((chip, idx) => (
                <div
                  key={chip}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    backgroundColor: "rgba(18, 12, 34, 0.86)",
                    border: "2px solid rgba(167, 123, 255, 0.38)",
                    borderRadius: "9999px",
                    padding: "11px 22px",
                    color: "#fff3d6",
                    fontFamily: "Inter",
                    fontWeight: 600,
                    fontSize: "21px",
                    lineHeight: 1,
                  }}
                >
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "9999px",
                      backgroundColor: CHIP_DOTS[idx % CHIP_DOTS.length],
                    }}
                  />
                  <span>{truncateAtWord(chip, 28)}</span>
                </div>
              ))}
            </div>

            {params.readingTime && (
              <div
                style={{
                  display: "flex",
                  fontFamily: "Inter",
                  fontWeight: 600,
                  fontSize: "20px",
                  color: "#b5a9d4",
                }}
              >
                {params.readingTime}
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts,
    },
  );
}

const ADDON_OG_THEMES: Record<
  AddonTheme,
  {
    outerBg: string;
    cardBg: string;
    badgeBg: string;
    ringColor: string;
    dividerColor: string;
    glowColor: string;
  }
> = {
  portals: {
    outerBg:
      "radial-gradient(circle at 18% 20%, #2f7bd1 0%, #194285 45%, #0e2249 78%, #09152e 100%)",
    cardBg:
      "radial-gradient(circle at 18% 20%, rgba(47, 123, 209, 0.52) 0%, rgba(16, 39, 86, 0.94) 56%, rgba(9, 21, 46, 0.98) 100%)",
    badgeBg: "radial-gradient(circle at 32% 22%, #2f7bd1 0%, #0b1a38 100%)",
    ringColor: "rgba(105, 204, 240, 0.42)",
    dividerColor: "rgba(105, 204, 240, 0.28)",
    glowColor: "rgba(105, 204, 240, 0.22)",
  },
  lockpicking: {
    outerBg:
      "radial-gradient(circle at 18% 20%, #4a505a 0%, #272b33 48%, #171a20 78%, #111318 100%)",
    cardBg:
      "radial-gradient(circle at 18% 20%, rgba(74, 80, 90, 0.54) 0%, rgba(30, 34, 41, 0.95) 56%, rgba(17, 19, 24, 0.98) 100%)",
    badgeBg: "radial-gradient(circle at 32% 22%, #4a505a 0%, #121418 100%)",
    ringColor: "rgba(255, 207, 90, 0.36)",
    dividerColor: "rgba(255, 207, 90, 0.22)",
    glowColor: "rgba(255, 207, 90, 0.16)",
  },
  wooty: {
    outerBg:
      "radial-gradient(circle at 18% 20%, #5a40a8 0%, #2b1a5e 45%, #181032 78%, #120c22 100%)",
    cardBg:
      "radial-gradient(circle at 18% 22%, rgba(90, 64, 168, 0.58) 0%, rgba(34, 22, 70, 0.92) 56%, rgba(18, 12, 34, 0.97) 100%)",
    badgeBg: "radial-gradient(circle at 32% 22%, #5a40a8 0%, #1c1338 100%)",
    ringColor: "rgba(167, 123, 255, 0.38)",
    dividerColor: "rgba(167, 123, 255, 0.24)",
    glowColor: "rgba(167, 123, 255, 0.18)",
  },
};

export interface AddonOgCardParams {
  name: string;
  gameName: string;
  tagline: string;
  status: "released" | "coming-soon";
  official: boolean;
  logo: AddonLogoVariant;
  theme: AddonTheme;
  version: string | null;
  gameVersion: string | null;
  license: string | null;
  curseForgeId: number | null;
  author: string;
}

export async function createAddonOgImageResponse(
  params: AddonOgCardParams,
): Promise<ImageResponse> {
  const fonts = await loadOgFonts();
  const palette = ADDON_OG_THEMES[params.theme] ?? ADDON_OG_THEMES.wooty;
  const displayTagline = truncateAtWord(params.tagline, 138);
  const titleFontSize = params.name.length <= 18 ? 68 : 56;

  const chips: Array<{ label: string; dot: string }> = [];
  if (params.version) {
    chips.push({ label: `v${params.version}`, dot: "#ffcf5a" });
  } else if (params.status === "coming-soon") {
    chips.push({ label: "Coming Soon", dot: "#ffcf5a" });
  }
  if (params.gameVersion) {
    chips.push({ label: params.gameVersion, dot: "#69ccf0" });
  } else {
    chips.push({ label: params.gameName, dot: "#69ccf0" });
  }
  if (params.license) {
    chips.push({ label: `${params.license} Open Source`, dot: "#5fd39a" });
  } else {
    chips.push({ label: `By ${params.author}`, dot: "#5fd39a" });
  }
  if (params.curseForgeId) {
    chips.push({ label: `CurseForge #${params.curseForgeId}`, dot: "#a77bff" });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          padding: "28px",
          backgroundColor: "#0e1224",
          backgroundImage: palette.outerBg,
          fontFamily: "Inter",
          color: "#fff3d6",
          overflow: "hidden",
        }}
      >
        {/* Soft corner glow */}
        <div
          style={{
            position: "absolute",
            top: "-180px",
            right: "-130px",
            width: "620px",
            height: "620px",
            borderRadius: "9999px",
            backgroundImage: `radial-gradient(circle, ${palette.glowColor} 0%, rgba(12, 16, 36, 0) 70%)`,
          }}
        />

        {/* Framed Add-on Card */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            borderRadius: "30px",
            border: "3px solid #140e1c",
            boxShadow: `inset 0 0 0 1.5px ${palette.ringColor}, 0 22px 54px rgba(8, 4, 18, 0.55)`,
            backgroundImage: palette.cardBg,
            padding: "38px 48px 34px 48px",
            overflow: "hidden",
          }}
        >
          {/* Top Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: params.official ? "#ffcf5a" : "#fff3d6",
                  color: "#1c1338",
                  border: "2.5px solid #140e1c",
                  boxShadow: "0 3px 0 #140e1c",
                  borderRadius: "9999px",
                  padding: "7px 20px",
                  fontFamily: "Fredoka",
                  fontWeight: 700,
                  fontSize: "21px",
                  lineHeight: 1,
                }}
              >
                {params.official ? "Official Wooty Add-on" : "Community Add-on"}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "rgba(12, 16, 36, 0.65)",
                  color: "#e6eeff",
                  border: `2px solid ${palette.ringColor}`,
                  borderRadius: "9999px",
                  padding: "8px 18px",
                  fontFamily: "Inter",
                  fontWeight: 600,
                  fontSize: "20px",
                  lineHeight: 1,
                }}
              >
                {params.gameName}
              </div>
            </div>

            {renderMiniBrandMark()}
          </div>

          {/* Center Main Brand Row */}
          <div
            style={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              gap: "42px",
            }}
          >
            <div
              style={{
                width: "184px",
                height: "184px",
                borderRadius: "38px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                backgroundImage: palette.badgeBg,
                border: "5px solid #140e1c",
                boxShadow:
                  "0 9px 0 #140e1c, 0 20px 40px rgba(8, 4, 18, 0.55), inset 0 0 0 2px rgba(255, 243, 214, 0.16)",
              }}
            >
              {renderAddonBadgeSvg(params.logo)}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                flex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontFamily: "Fredoka",
                  fontWeight: 700,
                  fontSize: `${titleFontSize}px`,
                  lineHeight: 1.04,
                  letterSpacing: "-0.02em",
                  color: "#fff3d6",
                  textShadow: "0 4px 0 #140e1c",
                }}
              >
                {params.name}
              </div>

              <div
                style={{
                  display: "flex",
                  fontFamily: "Inter",
                  fontWeight: 500,
                  fontSize: "27px",
                  lineHeight: 1.38,
                  color: "#e6e0ff",
                  maxWidth: "780px",
                }}
              >
                {displayTagline}
              </div>
            </div>
          </div>

          {/* Bottom Chips Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              paddingTop: "22px",
              borderTop: `2px solid ${palette.dividerColor}`,
              gap: "14px",
            }}
          >
            {chips.slice(0, 4).map((chip) => (
              <div
                key={chip.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  backgroundColor: "rgba(10, 14, 30, 0.82)",
                  border: `2px solid ${palette.ringColor}`,
                  borderRadius: "9999px",
                  padding: "11px 22px",
                  color: "#fff3d6",
                  fontFamily: "Inter",
                  fontWeight: 600,
                  fontSize: "20px",
                  lineHeight: 1,
                }}
              >
                <div
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "9999px",
                    backgroundColor: chip.dot,
                  }}
                />
                <span>{chip.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts,
    },
  );
}

export async function createOgHeroImageResponse(): Promise<ImageResponse> {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          padding: "32px",
          backgroundColor: "#120c22",
          backgroundImage:
            "radial-gradient(circle at 18% 20%, #5a40a8 0%, #2b1a5e 45%, #181032 78%, #120c22 100%)",
          fontFamily: "Inter",
          color: "#fff3d6",
          overflow: "hidden",
        }}
      >
        {/* Soft top-right arcane glow */}
        <div
          style={{
            position: "absolute",
            top: "-220px",
            right: "-160px",
            width: "720px",
            height: "720px",
            borderRadius: "9999px",
            backgroundImage:
              "radial-gradient(circle, rgba(105, 204, 240, 0.16) 0%, rgba(167, 123, 255, 0.08) 42%, rgba(18, 12, 34, 0) 70%)",
          }}
        />

        {/* Soft bottom-left violet glow */}
        <div
          style={{
            position: "absolute",
            bottom: "-240px",
            left: "-180px",
            width: "680px",
            height: "680px",
            borderRadius: "9999px",
            backgroundImage:
              "radial-gradient(circle, rgba(167, 123, 255, 0.16) 0%, rgba(90, 64, 168, 0.06) 46%, rgba(18, 12, 34, 0) 70%)",
          }}
        />

        {/* Framed Hero Card */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            borderRadius: "32px",
            border: "3px solid #140e1c",
            boxShadow:
              "inset 0 0 0 1.5px rgba(167, 123, 255, 0.34), 0 22px 54px rgba(8, 4, 18, 0.55)",
            backgroundImage:
              "radial-gradient(circle at 18% 22%, rgba(90, 64, 168, 0.58) 0%, rgba(34, 22, 70, 0.92) 56%, rgba(18, 12, 34, 0.97) 100%)",
            padding: "44px 56px 40px 56px",
            overflow: "hidden",
          }}
        >
          {/* Decorative corner gold 4-point sparkles */}
          <svg
            width="112"
            height="112"
            viewBox="0 0 108 108"
            style={{
              position: "absolute",
              top: "26px",
              right: "34px",
              opacity: 0.94,
            }}
          >
            <path
              d="M66,10 Q66,34 90,34 Q66,34 66,58 Q66,34 42,34 Q66,34 66,10Z"
              fill="#ffcf5a"
              stroke="#140e1c"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M26,56 Q26,68 38,68 Q26,68 26,80 Q26,68 14,68 Q26,68 26,56Z"
              fill="#69ccf0"
              stroke="#140e1c"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M84,72 Q84,80 92,80 Q84,80 84,88 Q84,80 76,80 Q84,80 84,72Z"
              fill="#ffcf5a"
              stroke="#140e1c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>

          {/* Vertically Balanced Main Brand Row */}
          <div
            style={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              gap: "48px",
            }}
          >
            {/* Exact Wooty W-Mark Badge */}
            <div
              style={{
                width: "216px",
                height: "216px",
                borderRadius: "44px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                backgroundImage:
                  "radial-gradient(circle at 32% 22%, #5a40a8 0%, #1c1338 100%)",
                border: "5px solid #140e1c",
                boxShadow:
                  "0 10px 0 #140e1c, 0 22px 44px rgba(8, 4, 18, 0.55), inset 0 0 0 2px rgba(255, 243, 214, 0.16)",
              }}
            >
              <svg
                width="194"
                height="194"
                viewBox="0 0 128 128"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M24 54 L42 100 L64 66 L86 100 L104 54"
                  fill="none"
                  stroke="#140e1c"
                  strokeWidth="23"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <path
                  d="M24 54 L42 100 L64 66 L86 100 L104 54"
                  fill="none"
                  stroke="#fff3d6"
                  strokeWidth="15"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <path
                  d="M64,14 Q64,30 80,30 Q64,30 64,46 Q64,30 48,30 Q64,30 64,14Z"
                  fill="#ffcf5a"
                  stroke="#140e1c"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M99,22 Q99,28 105,28 Q99,28 99,34 Q99,28 93,28 Q99,28 99,22Z"
                  fill="#ffcf5a"
                  stroke="#140e1c"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Cheer Pill + Wordmark + Tagline */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "18px",
                flex: 1,
                paddingRight: "52px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: "#ffcf5a",
                  color: "#1c1338",
                  border: "3px solid #140e1c",
                  boxShadow: "0 4px 0 #140e1c",
                  borderRadius: "9999px",
                  padding: "7px 20px",
                  fontFamily: "Fredoka",
                  fontWeight: 700,
                  fontSize: "22px",
                  lineHeight: 1,
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    d="M12,2 Q12,12 22,12 Q12,12 12,22 Q12,12 2,12 Q12,12 12,2Z"
                    fill="#1c1338"
                  />
                </svg>
                <span>{siteConfig.brand.cheer}</span>
              </div>

              <div
                style={{
                  display: "flex",
                  fontFamily: "Fredoka",
                  fontWeight: 700,
                  fontSize: "82px",
                  lineHeight: 1.02,
                  letterSpacing: "-0.02em",
                  color: "#fff3d6",
                  textShadow: "0 5px 0 #140e1c",
                }}
              >
                {siteConfig.brand.displayName}
              </div>

              <div
                style={{
                  display: "flex",
                  fontFamily: "Inter",
                  fontWeight: 500,
                  fontSize: "32px",
                  lineHeight: 1.36,
                  color: "#e8dcff",
                  maxWidth: "740px",
                }}
              >
                {OG_HERO_TAGLINE}
              </div>
            </div>
          </div>

          {/* Bottom Pills Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              paddingTop: "28px",
              borderTop: "2px solid rgba(167, 123, 255, 0.24)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
              }}
            >
              {OG_HERO_PILLS.map((pill) => (
                <div
                  key={pill.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "11px",
                    backgroundColor: "rgba(18, 12, 34, 0.8)",
                    border: "2px solid rgba(167, 123, 255, 0.38)",
                    borderRadius: "9999px",
                    padding: "13px 26px",
                    color: "#fff3d6",
                    fontFamily: "Inter",
                    fontWeight: 600,
                    fontSize: "23px",
                    lineHeight: 1,
                  }}
                >
                  <div
                    style={{
                      width: "11px",
                      height: "11px",
                      borderRadius: "9999px",
                      backgroundColor: pill.dot,
                    }}
                  />
                  <span>{pill.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts,
    },
  );
}
