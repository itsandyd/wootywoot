import type { Metadata } from "next";
import { ExternalLink, Rss } from "lucide-react";
import { siteConfig } from "@/site.config";
import { getSiteData, getVideoNotesData } from "@/lib/data";
import { fetchYouTubeVideos } from "@/lib/youtube";
import { getNowPlayingLabel, hasMultipleGames } from "@/lib/games";
import { buildAlternates } from "@/lib/metadata";
import { NowPlayingBadge } from "@/components/GameFilterBar";
import { VideoCatalogClient } from "@/components/VideoCatalogClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `Videos — ${siteConfig.videosSection.shortLabel}`,
  description: `Latest YouTube videos and Shorts from ${siteConfig.videosSection.shortLabel}, refreshed automatically.`,
  alternates: buildAlternates("/videos"),
};

export default async function VideosPage() {
  const [siteData, videoNotes] = await Promise.all([
    getSiteData(),
    getVideoNotesData(),
  ]);
  const { videos, apiStatus, error } = await fetchYouTubeVideos({
    currentGame: siteData.currentGame,
    videoNotes,
  });
  const multiGame = hasMultipleGames(siteData.gamesCtx);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-xs uppercase tracking-widest text-purple">
              {siteConfig.videosSection.label}
            </p>
            {!multiGame && (
              <NowPlayingBadge label={getNowPlayingLabel(siteData.gamesCtx)} />
            )}
          </div>
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">Videos</h1>
          <p className="max-w-2xl text-base text-muted">
            Every recent upload from {siteConfig.videosSection.shortLabel} (
            {siteConfig.videosSection.handle}) on YouTube, complete with
            chapters, topic filters, and a Shorts toggle.
          </p>
        </div>

        <a
          href={siteConfig.videosSection.channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="wooty-btn-gold shrink-0 px-4 py-2.5 text-sm"
        >
          <span>Watch {siteConfig.videosSection.handle}</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </header>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs text-muted">
        <Rss className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
        <span>
          <strong className="text-ink">Feed source:</strong> {apiStatus.reason}
        </span>
      </div>

      {error && videos.length === 0 ? (
        <div className="wooty-card p-8 text-center">
          <h2 className="text-xl font-bold text-ink">
            Could not load the YouTube feed right now
          </h2>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <a
            href={siteConfig.videosSection.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wooty-btn-gold mt-5 px-5 py-2.5 text-sm"
          >
            Watch directly on YouTube
          </a>
        </div>
      ) : (
        <VideoCatalogClient
          videos={videos}
          games={siteData.games}
          showGameFilter={multiGame}
        />
      )}
    </div>
  );
}
