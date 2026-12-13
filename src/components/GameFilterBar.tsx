"use client";

import { Gamepad2 } from "lucide-react";
import type { GameConfig } from "@/site.config";

export function NowPlayingBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-semibold text-ink">
      <Gamepad2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

interface GameFilterBarProps {
  games: readonly GameConfig[];
  selectedGame: string;
  onSelect: (gameId: string) => void;
}

export function GameFilterBar({
  games,
  selectedGame,
  onSelect,
}: GameFilterBarProps) {
  if (games.length <= 1) return null;

  return (
    <div
      role="group"
      aria-label="Filter by game"
      className="flex flex-wrap items-center gap-2"
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
        <Gamepad2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
        <span>Game:</span>
      </span>
      <button
        type="button"
        onClick={() => onSelect("all")}
        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
          selectedGame === "all"
            ? "border-2 border-outline bg-gold text-[#1c1338]"
            : "border border-line bg-surface-2 text-muted hover:border-purple hover:text-ink"
        }`}
      >
        All games
      </button>
      {games.map((game) => (
        <button
          key={game.id}
          type="button"
          onClick={() => onSelect(game.id)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
            selectedGame === game.id
              ? "border-2 border-outline bg-gold text-[#1c1338]"
              : "border border-line bg-surface-2 text-muted hover:border-purple hover:text-ink"
          }`}
        >
          {game.name}
        </button>
      ))}
    </div>
  );
}
