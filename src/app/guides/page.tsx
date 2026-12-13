import type { Metadata } from "next";
import { getAllGuides } from "@/lib/content";
import { getGames, getNowPlayingLabel, hasMultipleGames } from "@/lib/games";
import { NowPlayingBadge } from "@/components/GameFilterBar";
import { GuidesCatalogClient } from "@/components/GuidesCatalogClient";

export const metadata: Metadata = {
  title: "Guides",
  description:
    "Written guides in MDX — walkthroughs, breakdowns, checklists, and Wooty add-on docs for the games we play.",
};

export default function GuidesPage() {
  const guides = getAllGuides().map((g) => g.frontmatter);
  const games = getGames();
  const multiGame = hasMultipleGames();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-purple">
            Written Guides (MDX)
          </p>
          {!multiGame && <NowPlayingBadge label={getNowPlayingLabel()} />}
        </div>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">Guides</h1>
        <p className="max-w-2xl text-base text-muted">
          Quick-reference guides paired with our YouTube videos and Wooty
          add-ons. Guides marked{" "}
          <span className="rounded bg-warn/20 px-1.5 py-0.5 text-xs font-bold text-warn">
            DRAFT
          </span>{" "}
          are starter v1 placeholders waiting for full write-ups from Andrew and
          the GFG bot.
        </p>
      </header>

      <GuidesCatalogClient
        guides={guides}
        games={games}
        showGameFilter={multiGame}
      />
    </div>
  );
}
