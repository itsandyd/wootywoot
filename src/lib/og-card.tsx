import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/site.config";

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
