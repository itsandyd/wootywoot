"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Play } from "lucide-react";
import type { GameConfig } from "@/site.config";
import type { GuideFrontmatter, GuideTopic } from "@/lib/content";
import { GameFilterBar } from "@/components/GameFilterBar";

const TOPIC_ORDER: GuideTopic[] = [
  "Add-ons",
  "Dungeons",
  "Classes",
  "Leveling",
  "PvP",
];

interface GuidesCatalogClientProps {
  guides: GuideFrontmatter[];
  games: readonly GameConfig[];
  showGameFilter: boolean;
}

export function GuidesCatalogClient({
  guides,
  games,
  showGameFilter,
}: GuidesCatalogClientProps) {
  const [selectedGame, setSelectedGame] = useState<string>("all");

  const gameNameMap = useMemo(
    () => new Map(games.map((g) => [g.id, g.name])),
    [games],
  );

  const visibleGuides = useMemo(() => {
    if (!showGameFilter || selectedGame === "all") return guides;
    return guides.filter((g) => g.game === selectedGame);
  }, [guides, showGameFilter, selectedGame]);

  const grouped = useMemo(
    () =>
      TOPIC_ORDER.map((topic) => ({
        topic,
        items: visibleGuides.filter((g) => g.topic === topic),
      })).filter((group) => group.items.length > 0),
    [visibleGuides],
  );

  if (guides.length === 0) {
    return (
      <div className="wooty-card flex flex-col items-center gap-4 p-8 text-center sm:p-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-outline bg-gold text-[#1c1338]">
          <BookOpen className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-bold text-ink">
            Guides are on the way
          </h2>
          <p className="max-w-md text-sm text-muted">
            Guides are on the way —{" "}
            <Link
              href="/videos"
              className="font-semibold text-purple underline underline-offset-2 hover:text-ink"
            >
              watch the latest videos
            </Link>{" "}
            in the meantime.
          </p>
        </div>
        <Link href="/videos" className="wooty-btn-gold px-5 py-2.5 text-sm">
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>Watch the latest videos</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {showGameFilter && (
        <div className="wooty-card p-4">
          <GameFilterBar
            games={games}
            selectedGame={selectedGame}
            onSelect={setSelectedGame}
          />
        </div>
      )}

      {grouped.length === 0 ? (
        <div className="wooty-card p-8 text-center">
          <p className="font-display text-lg font-bold text-ink">
            No guides for this game yet
          </p>
          <button
            type="button"
            onClick={() => setSelectedGame("all")}
            className="wooty-btn-surface mt-4 px-4 py-2 text-sm"
          >
            Show all games
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {grouped.map(({ topic, items }) => (
            <section key={topic} className="space-y-4">
              <div className="flex items-center gap-2 border-b border-line pb-2">
                <BookOpen className="h-5 w-5 text-gold" aria-hidden="true" />
                <h2 className="text-2xl font-bold text-ink">{topic}</h2>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {items.map((fm) => (
                  <article
                    key={fm.slug}
                    className="wooty-card flex flex-col justify-between p-6 transition-transform duration-150 hover:-translate-y-0.5 hover:border-purple"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {showGameFilter && (
                          <span className="rounded-full border border-purple/40 bg-purple/10 px-2.5 py-0.5 font-semibold text-purple">
                            {gameNameMap.get(fm.game) ?? fm.game}
                          </span>
                        )}
                        {fm.videoId && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-semibold text-blue">
                            <Play
                              className="h-3 w-3 fill-current"
                              aria-hidden="true"
                            />
                            Paired video
                          </span>
                        )}
                        <span className="text-muted">{fm.readingTime}</span>
                      </div>

                      <h3 className="text-xl font-bold text-ink">
                        <Link
                          href={`/guides/${fm.slug}`}
                          className="hover:text-purple"
                        >
                          {fm.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-muted">{fm.summary}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
                      <span>Updated {fm.updatedAt}</span>
                      <Link
                        href={`/guides/${fm.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-purple hover:underline"
                      >
                        <span>Read guide</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
