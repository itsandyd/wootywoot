import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Users, Wrench } from "lucide-react";
import { getAllAddons } from "@/lib/content";
import { AddonCard } from "@/components/AddonCard";
import { WootyLogo } from "@/components/BrandMarks";

export const metadata: Metadata = {
  title: "WoW Forever Add-ons",
  description:
    "The Wooty add-on suite for WoW Forever — official open-source add-ons like Wooty Portals plus community-made add-ons like Wooty Lockpicking.",
};

export default function AddonsPage() {
  const addons = getAllAddons();
  const official = addons.filter((a) => a.frontmatter.official);
  const community = addons.filter((a) => !a.frontmatter.official);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-purple">
          Wooty Add-on Suite
        </p>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          WoW Forever Add-ons
        </h1>
        <p className="max-w-2xl text-base text-muted">
          Free, lightweight WoW Forever add-ons linked directly to CurseForge
          and GitHub. Official Wooty releases sit alongside community-built
          add-ons from the Wooty family.
        </p>
      </header>

      <section aria-labelledby="official-addons-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 id="official-addons-heading" className="text-2xl font-bold text-ink">
            Official Wooty Add-ons
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {official.map((doc) => (
            <AddonCard key={doc.frontmatter.slug} addon={doc.frontmatter} />
          ))}
        </div>
      </section>

      <section aria-labelledby="community-addons-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue" aria-hidden="true" />
          <h2 id="community-addons-heading" className="text-2xl font-bold text-ink">
            Community Add-ons
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {community.map((doc) => (
            <AddonCard key={doc.frontmatter.slug} addon={doc.frontmatter} />
          ))}

          <article className="wooty-card flex flex-col justify-between p-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <WootyLogo
                  size={48}
                  className="rounded-xl shadow-[0_0_0_2.5px_#140e1c]"
                />
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted">
                    <Wrench className="h-3 w-3" aria-hidden="true" />
                    Developers welcome
                  </span>
                  <h3 className="mt-0.5 text-xl font-bold text-ink">
                    Build a Wooty Add-on
                  </h3>
                </div>
              </div>
              <p className="text-sm text-muted">
                Have a small, focused WoW Forever add-on idea? Grab the Wooty
                logo kit, check our open-source tips, and submit it to join the
                suite.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/community/build"
                className="wooty-btn-cream px-4 py-2 text-sm"
              >
                <span>Dev guide &amp; logo kit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/community"
                className="wooty-btn-surface px-4 py-2 text-sm"
              >
                Submit an add-on
              </Link>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
