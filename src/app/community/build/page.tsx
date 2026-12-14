import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Palette,
} from "lucide-react";
import { buildAlternates } from "@/lib/metadata";
import {
  WootyLockpickingLogo,
  WootyLogo,
  WootyPortalsLogo,
} from "@/components/BrandMarks";

export const metadata: Metadata = {
  title: "Build a Wooty Add-on",
  description:
    "Developer guide for creating an add-on in the Wooty family: naming, logo kit colors, MIT open-source conventions, and release tips.",
  alternates: buildAlternates("/community/build"),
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

      {/* How we build our add-ons + Agent Pack */}
      <section
        aria-labelledby="how-we-build-heading"
        className="wooty-grad-purple rounded-2xl border-2 border-outline p-6 text-cream shadow-lg"
      >
        <div className="space-y-2.5">
          <p className="font-mono text-xs uppercase tracking-widest text-gold">
            AI Workflow &amp; Starter Pack
          </p>
          <h2
            id="how-we-build-heading"
            className="text-2xl font-bold text-cream"
          >
            How we build our add-ons
          </h2>
          <p className="max-w-2xl text-sm text-[#e8dcff]">
            Want to build your own WoW add-on with an AI coding agent the way we
            built Wooty Portals? Read our full step-by-step workflow — git
            branches, offline LuaJIT tests, second-model reviews, and safe
            releases — and grab the ready-made agent pack.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/guides/how-we-build-our-addons"
            className="wooty-btn-gold px-4 py-2.5 text-sm"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Read the build guide</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href="/downloads/agent-pack.zip"
            download="agent-pack.zip"
            className="wooty-btn-cream px-4 py-2.5 text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download agent-pack.zip</span>
          </a>
        </div>
      </section>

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
          Good defaults for Wooty add-ons
        </h2>
        <ul className="space-y-2.5 text-sm text-muted">
          {[
            "Write from scratch and respect licenses (MIT is used for Wooty Portals). Never copy All Rights Reserved add-ons.",
            "Keep your UI clean and avoid restyling shared global widgets that leak into other add-ons.",
            "Use original icons and artwork rather than copyrighted game assets so CurseForge, Discord, and the website stay clear of trademark issues.",
            "Include clear commands and test against your target game's client rules and API limits.",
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
    </div>
  );
}
