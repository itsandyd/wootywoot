import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Users } from "lucide-react";
import type { AddonFrontmatter } from "@/lib/content";
import { AddonLogo } from "@/components/BrandMarks";
import { CurseForgeButton } from "@/components/CurseForgeButton";

const THEME_GRADIENTS: Record<AddonFrontmatter["theme"], string> = {
  portals: "wooty-grad-portals",
  lockpicking: "wooty-grad-lockpicking",
  wooty: "wooty-grad-purple",
};

export function AddonCard({
  addon,
  gameName,
}: {
  addon: AddonFrontmatter;
  gameName?: string;
}) {
  const isPortals = addon.theme === "portals";

  return (
    <article
      className={`wooty-card flex flex-col overflow-hidden ${
        isPortals ? "portal-swirl-card" : "transition-transform duration-150 hover:-translate-y-0.5"
      }`}
    >
      <div
        className={`${THEME_GRADIENTS[addon.theme]} relative z-10 flex items-center gap-4 border-b-2 border-outline p-5 text-cream`}
      >
        <AddonLogo
          variant={addon.logo}
          size={60}
          className="shrink-0 rounded-2xl shadow-[0_0_0_3px_#140e1c]"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {addon.official ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-outline bg-gold px-2 py-0.5 text-[11px] font-bold text-[#1c1338]">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Official
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-outline bg-cream px-2 py-0.5 text-[11px] font-bold text-[#1c1338]">
                <Users className="h-3 w-3" aria-hidden="true" />
                Community
              </span>
            )}
            {addon.status === "coming-soon" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-cream/30 bg-black/35 px-2 py-0.5 text-[11px] font-semibold text-cream">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Coming soon
              </span>
            )}
          </div>
          <h3 className="mt-1 truncate text-xl font-bold text-cream">
            <Link
              href={`/addons/${addon.slug}`}
              className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {addon.name}
            </Link>
          </h3>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-3">
          <p className="text-sm text-muted">{addon.tagline}</p>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            {gameName && (
              <span className="rounded-lg border border-purple/40 bg-purple/10 px-2 py-0.5 font-semibold text-purple">
                {gameName}
              </span>
            )}
            {addon.version ? (
              <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5 font-medium text-ink">
                v{addon.version}
              </span>
            ) : (
              <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5">
                Version TBD
              </span>
            )}
            {addon.gameVersion && (
              <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5">
                {addon.gameVersion}
              </span>
            )}
            {addon.license && (
              <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5">
                {addon.license}
              </span>
            )}
            <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5">
              By {addon.author}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {addon.curseForgeUrl ? (
            <CurseForgeButton
              href={addon.curseForgeUrl}
              label="CurseForge"
              size="sm"
            />
          ) : (
            <Link
              href={`/addons/${addon.slug}`}
              className="wooty-btn-cream px-3.5 py-1.5 text-sm"
            >
              Coming soon
            </Link>
          )}

          <Link
            href={`/addons/${addon.slug}`}
            className="wooty-btn-surface px-3.5 py-1.5 text-sm"
          >
            <span>Details</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
