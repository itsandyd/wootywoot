import type { Metadata } from "next";
import { getAllAddons } from "@/lib/content";
import { getGames, getNowPlayingLabel, hasMultipleGames } from "@/lib/games";
import { AddonsCatalogClient } from "@/components/AddonsCatalogClient";
import { NowPlayingBadge } from "@/components/GameFilterBar";

export const metadata: Metadata = {
  title: "Add-ons",
  description:
    "The Wooty add-on suite — official open-source add-ons like Wooty Portals plus community-made add-ons like Wooty Lockpicking.",
};

export default function AddonsPage() {
  const addons = getAllAddons().map((doc) => doc.frontmatter);
  const games = getGames();
  const multiGame = hasMultipleGames();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-purple">
            Wooty Add-on Suite
          </p>
          {!multiGame && <NowPlayingBadge label={getNowPlayingLabel()} />}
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
        games={games}
        showGameFilter={multiGame}
      />
    </div>
  );
}
