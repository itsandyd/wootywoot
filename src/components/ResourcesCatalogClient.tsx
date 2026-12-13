"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Compass,
  ExternalLink,
  Map as MapIcon,
  ScrollText,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { GameConfig } from "@/site.config";
import { GameFilterBar } from "@/components/GameFilterBar";

export interface ResourceLinkItem {
  title: string;
  description: string;
  href: string;
  tag: string;
  game: string;
}

export interface PlannedToolItem {
  title: string;
  status: string;
  description: string;
  icon: "map" | "compass" | "scroll";
  game: string;
}

const TOOL_ICONS = {
  map: MapIcon,
  compass: Compass,
  scroll: ScrollText,
} as const;

interface ResourcesCatalogClientProps {
  links: readonly ResourceLinkItem[];
  plannedTools: readonly PlannedToolItem[];
  games: readonly GameConfig[];
  showGameFilter: boolean;
}

export function ResourcesCatalogClient({
  links,
  plannedTools,
  games,
  showGameFilter,
}: ResourcesCatalogClientProps) {
  const [selectedGame, setSelectedGame] = useState<string>("all");

  const gameNameMap = useMemo(
    () => new Map(games.map((g) => [g.id, g.name])),
    [games],
  );

  const visibleLinks = useMemo(() => {
    if (!showGameFilter || selectedGame === "all") return links;
    return links.filter(
      (item) => item.game === "all" || item.game === selectedGame,
    );
  }, [links, showGameFilter, selectedGame]);

  const visibleTools = useMemo(() => {
    if (!showGameFilter || selectedGame === "all") return plannedTools;
    return plannedTools.filter(
      (tool) => tool.game === "all" || tool.game === selectedGame,
    );
  }, [plannedTools, showGameFilter, selectedGame]);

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

      <section aria-labelledby="curated-links-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 id="curated-links-heading" className="text-2xl font-bold text-ink">
            Official &amp; Verified Links
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {visibleLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-card group flex flex-col justify-between gap-3 p-5 transition-transform duration-150 hover:-translate-y-0.5 hover:border-purple"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-purple">
                      {item.tag}
                    </span>
                    {showGameFilter && item.game !== "all" && (
                      <span className="rounded-md border border-purple/40 bg-purple/10 px-2 py-0.5 text-[11px] font-semibold text-purple">
                        {gameNameMap.get(item.game) ?? item.game}
                      </span>
                    )}
                  </div>
                  <ExternalLink
                    className="h-4 w-4 text-muted transition-colors group-hover:text-ink"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-lg font-bold text-ink group-hover:text-purple">
                  {item.title}
                </h3>
                <p className="text-sm text-muted">{item.description}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="planned-tools-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-blue" aria-hidden="true" />
          <h2 id="planned-tools-heading" className="text-2xl font-bold text-ink">
            Upcoming Web Tools
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {visibleTools.map((tool) => {
            const Icon = TOOL_ICONS[tool.icon];
            return (
              <article key={tool.title} className="wooty-card space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-2 text-blue">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {showGameFilter && tool.game !== "all" && (
                      <span className="rounded-full border border-purple/40 bg-purple/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple">
                        {gameNameMap.get(tool.game) ?? tool.game}
                      </span>
                    )}
                    <span className="rounded-full bg-warn/15 px-2.5 py-0.5 text-[11px] font-bold text-warn">
                      {tool.status}
                    </span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-ink">{tool.title}</h3>
                <p className="text-sm text-muted">{tool.description}</p>
              </article>
            );
          })}
        </div>

        <div className="wooty-card flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">
            <strong className="text-ink">TODO:</strong> Curate additional
            community calculators, databases, and reference tools approved by
            Andrew and the GFG bot.
          </p>
          <Link
            href="/community"
            className="wooty-btn-surface shrink-0 px-4 py-2 text-sm"
          >
            Suggest a resource in Discord
          </Link>
        </div>
      </section>
    </div>
  );
}
