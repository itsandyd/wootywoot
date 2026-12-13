import type { Metadata } from "next";
import { getResourcesData, getSiteData } from "@/lib/data";
import { getNowPlayingLabel, hasMultipleGames } from "@/lib/games";
import { buildAlternates } from "@/lib/metadata";
import { NowPlayingBadge } from "@/components/GameFilterBar";
import { ResourcesCatalogClient } from "@/components/ResourcesCatalogClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Resources & Tools",
  description:
    "Curated Wooty links, add-on references, and planned web tools for the games we play.",
  alternates: buildAlternates("/resources"),
};

export default async function ResourcesPage() {
  const [siteData, resources] = await Promise.all([
    getSiteData(),
    getResourcesData(),
  ]);
  const multiGame = hasMultipleGames(siteData.gamesCtx);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-purple">
            Links &amp; Utilities
          </p>
          {!multiGame && (
            <NowPlayingBadge label={getNowPlayingLabel(siteData.gamesCtx)} />
          )}
        </div>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Resources &amp; Tools
        </h1>
        <p className="max-w-2xl text-base text-muted">
          Verified links for Wooty projects and community channels, plus
          lightweight browser tools we&apos;re building.
        </p>
      </header>

      <ResourcesCatalogClient
        links={resources.links}
        plannedTools={resources.tools}
        games={siteData.games}
        showGameFilter={multiGame}
      />
    </div>
  );
}
