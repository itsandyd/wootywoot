"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck, Users, Wrench } from "lucide-react";
import type { GameConfig } from "@/site.config";
import type { AddonFrontmatter } from "@/lib/content";
import { AddonCard } from "@/components/AddonCard";
import { WootyLogo } from "@/components/BrandMarks";
import { GameFilterBar } from "@/components/GameFilterBar";

interface AddonsCatalogClientProps {
  addons: AddonFrontmatter[];
  games: readonly GameConfig[];
  showGameFilter: boolean;
}

export function AddonsCatalogClient({
  addons,
  games,
  showGameFilter,
}: AddonsCatalogClientProps) {
  const [selectedGame, setSelectedGame] = useState<string>("all");

  const gameNameMap = useMemo(
    () => new Map(games.map((g) => [g.id, g.name])),
    [games],
  );

  const visibleAddons = useMemo(() => {
    if (!showGameFilter || selectedGame === "all") return addons;
    return addons.filter((addon) => addon.game === selectedGame);
  }, [addons, showGameFilter, selectedGame]);

  const official = visibleAddons.filter((a) => a.official);
  const community = visibleAddons.filter((a) => !a.official);

  return (
    <div className="space-y-12">
      {showGameFilter && (
        <div className="wooty-card p-4">
          <GameFilterBar
            games={games}
            selectedGame={selectedGame}
            onSelect={setSelectedGame}
          />
        </div>
      )}

      {official.length > 0 && (
        <section aria-labelledby="official-addons-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2
              id="official-addons-heading"
              className="text-2xl font-bold text-ink"
            >
              Official Wooty Add-ons
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {official.map((addon) => (
              <AddonCard
                key={addon.slug}
                addon={addon}
                gameName={
                  showGameFilter
                    ? (gameNameMap.get(addon.game) ?? addon.game)
                    : undefined
                }
              />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="community-addons-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue" aria-hidden="true" />
          <h2
            id="community-addons-heading"
            className="text-2xl font-bold text-ink"
          >
            Community Add-ons
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {community.map((addon) => (
            <AddonCard
              key={addon.slug}
              addon={addon}
              gameName={
                showGameFilter
                  ? (gameNameMap.get(addon.game) ?? addon.game)
                  : undefined
              }
            />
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
                Have a small, focused add-on idea? Check out our Wooty logo
                system, open-source tips, and submit it to join the suite.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/guides/how-we-build-our-addons"
                className="wooty-btn-gold px-4 py-2 text-sm"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>How we build ours</span>
              </Link>
              <Link
                href="/community/build"
                className="wooty-btn-cream px-4 py-2 text-sm"
              >
                <span>Dev guide &amp; logo system</span>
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
