import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Palette } from "lucide-react";
import {
  WootyLockpickingLogo,
  WootyLogo,
  WootyPortalsLogo,
} from "@/components/BrandMarks";

export const metadata: Metadata = {
  title: "Build a Wooty Add-on",
  description:
    "Developer guide for creating a WoW Forever add-on in the Wooty family: naming, logo kit colors, MIT open-source conventions, and CurseForge tips.",
};

const SWATCHES = [
  {
    name: "Wooty Purple",
    hex: "#5a40a8 → #1c1338",
    style: "radial-gradient(circle at 30% 20%, #5a40a8, #1c1338)",
  },
  {
    name: "Portals Blue",
    hex: "#2f7bd1 → #0b1a38",
    style: "radial-gradient(circle at 30% 20%, #2f7bd1, #0b1a38)",
  },
  {
    name: "Lockpicking Steel",
    hex: "#4a505a → #121418",
    style: "radial-gradient(circle at 30% 20%, #4a505a, #121418)",
  },
  { name: "W Cream", hex: "#fff3d6", style: "#fff3d6" },
  { name: "Cheer Gold", hex: "#ffcf5a", style: "#ffcf5a" },
  { name: "Outline Ink", hex: "#140e1c", style: "#140e1c" },
];

export default function CommunityBuildPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <Link
        href="/community"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Community</span>
      </Link>

      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-purple">
          Developer Guide
        </p>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Build a Wooty Add-on
        </h1>
        <p className="text-base text-muted">
          The Wooty add-on family shares a recognizable visual language while
          giving every add-on its own silhouette and radial gradient color.
        </p>
      </header>

      {/* Logo system */}
      <section className="wooty-card space-y-5 p-6">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-ink">
            The &ldquo;W on the thing&rdquo; Logo System
          </h2>
        </div>

        <p className="text-sm text-muted">
          Every Wooty mark uses a chunky cream <strong>W</strong> (
          <code>#fff3d6</code>) with a heavy dark outline (<code>#140e1c</code>)
          placed over one clear silhouette on a deep radial gradient, so add-ons
          stay legible even at 32×32 in-game minimap sizes.
        </p>

        <div className="flex flex-wrap items-center gap-5 pt-1">
          <figure className="flex flex-col items-center gap-2">
            <WootyLogo
              size={84}
              className="rounded-2xl shadow-[0_0_0_3px_#140e1c]"
            />
            <figcaption className="text-xs font-semibold text-muted">
              Wooty Family
            </figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <WootyPortalsLogo
              size={84}
              className="rounded-2xl shadow-[0_0_0_3px_#140e1c]"
            />
            <figcaption className="text-xs font-semibold text-muted">
              Wooty Portals
            </figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <WootyLockpickingLogo
              size={84}
              className="rounded-2xl shadow-[0_0_0_3px_#140e1c]"
            />
            <figcaption className="text-xs font-semibold text-muted">
              Wooty Lockpicking
            </figcaption>
          </figure>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
          {SWATCHES.map((swatch) => (
            <div
              key={swatch.name}
              className="overflow-hidden rounded-xl border border-line bg-surface-2 text-xs"
            >
              <div className="h-12" style={{ background: swatch.style }} />
              <div className="p-2.5">
                <div className="font-semibold text-ink">{swatch.name}</div>
                <div className="font-mono text-[11px] text-muted">
                  {swatch.hex}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Practical guidelines */}
      <section className="wooty-card space-y-4 p-6">
        <h2 className="text-2xl font-bold text-ink">
          Good defaults for WoW Forever add-ons
        </h2>
        <ul className="space-y-2.5 text-sm text-muted">
          {[
            "Write from scratch and respect licenses (MIT is used for Wooty Portals). Never copy All Rights Reserved add-ons.",
            "Keep your UI clean and avoid restyling pooled global widgets that leak into other add-ons.",
            "Use original icons/TGAs rather than Blizzard spell artwork so CurseForge, Discord, and the website stay clear of trademark issues.",
            "Include clear slash commands and test against WoW Forever's client rules (such as hardware-click chat rules and surname names with no realm).",
            "Publish clean release zips to CurseForge and tag matching GitHub Releases so wootywoot.com can display your changelog automatically.",
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-good"
                aria-hidden="true"
              />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-warn/40 bg-warn/10 p-5 text-xs text-muted">
        <div className="flex items-center gap-2 font-bold text-warn">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Open TODOs for this dev guide</span>
        </div>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            TODO: Add downloadable SVG + 64×64 TGA logo kit zip once Andrew
            approves publishing the template assets.
          </li>
          <li>
            TODO: Link an MIT starter add-on template repository once created.
          </li>
          <li>
            TODO: Add Andrew&apos;s finalized community listing policy (Plan
            Decision #6).
          </li>
        </ul>
      </section>
    </div>
  );
}
