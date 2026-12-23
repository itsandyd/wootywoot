"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Play } from "lucide-react";
import type { GameConfig } from "@/site.config";
import type { GuideFrontmatter } from "@/lib/content";
import { VALID_GUIDE_TOPICS, type GuideTopic } from "@/lib/guide-topics";
import { GameFilterBar } from "@/components/GameFilterBar";

export const GUIDE_TOPIC_ORDER: readonly GuideTopic[] = VALID_GUIDE_TOPICS;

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
  const [selectedTopic, setSelectedTopic] = useState<GuideTopic | "All">("All");

  const gameNameMap = useMemo(
    () => new Map(games.map((g) => [g.id, g.name])),
    [games],
  );

  const guidesForGame = useMemo(() => {
    if (!showGameFilter || selectedGame === "all") return guides;
    return guides.filter((g) => g.game === selectedGame);
  }, [guides, showGameFilter, selectedGame]);

  const topicCounts = useMemo(() => {
    const counts = new Map<GuideTopic, number>();
    for (const topic of GUIDE_TOPIC_ORDER) {
      counts.set(topic, 0);
    }
    for (const guide of guidesForGame) {
      counts.set(guide.topic, (counts.get(guide.topic) ?? 0) + 1);
    }
    return counts;
  }, [guidesForGame]);

  const visibleGuides = useMemo(() => {
    if (selectedTopic === "All") return guidesForGame;
    return guidesForGame.filter((g) => g.topic === selectedTopic);
  }, [guidesForGame, selectedTopic]);

  const grouped = useMemo(
    () =>
      GUIDE_TOPIC_ORDER.map((topic) => ({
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
    <div className="space-y-8">
      <div className="wooty-card space-y-4 p-4 sm:p-5">
        {showGameFilter && (
          <GameFilterBar
            games={games}
            selectedGame={selectedGame}
            onSelect={(gameId) => {
              setSelectedGame(gameId);
              setSelectedTopic("All");
            }}
          />
        )}

        <div
          role="group"
          aria-label="Filter guides by topic"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedTopic("All")}
            aria-pressed={selectedTopic === "All"}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedTopic === "All"
                ? "border-2 border-outline bg-gold text-[#1c1338]"
                : "border border-line bg-surface-2 text-muted hover:border-purple hover:text-ink"
            }`}
          >
            All topics ({guidesForGame.length})
          </button>
          {GUIDE_TOPIC_ORDER.map((topic) => {
            const count = topicCounts.get(topic) ?? 0;
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-2 border-outline bg-gold text-[#1c1338]"
                    : "border border-line bg-surface-2 text-muted hover:border-purple hover:text-ink"
                }`}
              >
                <span>{topic}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
                      active
                        ? "bg-[#1c1338]/15 text-[#1c1338]"
                        : "bg-surface text-muted"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="wooty-card p-8 text-center">
          <p className="font-display text-lg font-bold text-ink">
            {selectedTopic !== "All"
              ? `No ${selectedTopic} guides published yet`
              : "No guides for this game yet"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {selectedTopic !== "All"
              ? "Check back as new breakdowns land, or browse all published guides below."
              : "Try switching back to all games."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedGame("all");
              setSelectedTopic("All");
            }}
            className="wooty-btn-surface mt-4 px-4 py-2 text-sm"
          >
            Show all guides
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
                        <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-semibold text-muted">
                          {fm.topic}
                        </span>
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
