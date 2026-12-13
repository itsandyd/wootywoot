import { siteConfig, type GameConfig } from "@/site.config";

export interface GamesContext {
  readonly games: readonly GameConfig[];
  readonly currentGame: string;
}

const defaultGamesContext: GamesContext = {
  games: siteConfig.games,
  currentGame: siteConfig.currentGame,
};

export function getGames(
  ctx: GamesContext = defaultGamesContext,
): readonly GameConfig[] {
  return ctx.games;
}

export function getGameById(
  gameId: string | null | undefined,
  ctx: GamesContext = defaultGamesContext,
): GameConfig | null {
  if (!gameId) return null;
  return ctx.games.find((game) => game.id === gameId) ?? null;
}

export function getCurrentGame(
  ctx: GamesContext = defaultGamesContext,
): GameConfig {
  return (
    getGameById(ctx.currentGame, ctx) ??
    ctx.games[0] ?? { id: ctx.currentGame, name: ctx.currentGame }
  );
}

export function getGameName(
  gameId: string | null | undefined,
  ctx: GamesContext = defaultGamesContext,
): string {
  if (!gameId) return getCurrentGame(ctx).name;
  return getGameById(gameId, ctx)?.name ?? gameId;
}

export function hasMultipleGames(
  ctx: GamesContext = defaultGamesContext,
): boolean {
  return ctx.games.length > 1;
}

export function getNowPlayingLabel(
  ctx: GamesContext = defaultGamesContext,
): string {
  return `Now playing: ${getCurrentGame(ctx).name}`;
}

export function resolveVideoGameId(
  videoNoteGame: string | null | undefined,
  ctx: GamesContext = defaultGamesContext,
): string {
  const trimmed = videoNoteGame?.trim();
  return trimmed ? trimmed : ctx.currentGame;
}

export function formatVideoSeoTitle(
  cleanTitle: string,
  gameId: string | null | undefined,
  ctx: GamesContext = defaultGamesContext,
): string {
  const gameName = getGameName(gameId, ctx);
  return `${gameName} — ${cleanTitle}`;
}

export function formatAddonSeoTitle(
  addonName: string,
  gameId: string | null | undefined,
  ctx: GamesContext = defaultGamesContext,
): string {
  const gameName = getGameName(gameId, ctx);
  return `${gameName} ${addonName}`;
}
