import type { Metadata } from "next";
import { getAddonsData, getSiteData } from "@/lib/data";
import { getNowPlayingLabel, hasMultipleGames } from "@/lib/games";
import { buildAlternates } from "@/lib/metadata";
import { AddonsCatalogClient } from "@/components/AddonsCatalogClient";
import { NowPlayingBadge } from "@/components/GameFilterBar";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Add-ons",
  description:
    "The Wooty add-on suite — official open-source add-ons like Wooty Portals plus community-made add-ons like Wooty Lockpicking.",
  alternates: buildAlternates("/addons"),
};

export default async function AddonsPage() {
  const [siteData, addonDocs] = await Promise.all([
    getSiteData(),
    getAddonsData(),
  ]);
  const addons = addonDocs.map((doc) => doc.frontmatter);
  const multiGame = hasMultipleGames(siteData.gamesCtx);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-purple">
            Wooty Add-on Suite
          </p>
          {!multiGame && (
            <NowPlayingBadge label={getNowPlayingLabel(siteData.gamesCtx)} />
          )}
        </div>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Wooty Add-ons
        </h1>
        <p className="max-w-2xl text-base text-muted">
          Free, lightweight add-ons linked directly to CurseForge and GitHub.
          Official Wooty releases sit alongside community-built add-ons from
          the Wooty family.
        </p>
      </header>

      <AddonsCatalogClient
        addons={addons}
        games={siteData.games}
        showGameFilter={multiGame}
      />
    </div>
  );
}
