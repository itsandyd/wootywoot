"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, ListVideo } from "lucide-react";
import type { VideoChapter } from "@/lib/youtube";
import type { GuideSectionLink } from "@/lib/content";
import { LiteYouTubeEmbed } from "@/components/LiteYouTubeEmbed";

interface VideoPlayerWithChaptersProps {
  videoId: string;
  title: string;
  thumbnailUrl?: string;
  chapters: VideoChapter[];
  sections?: GuideSectionLink[];
  layout?: "stacked" | "sidebar";
  videoPageHref?: string;
  youtubeUrl?: string;
}

export function VideoPlayerWithChapters({
  videoId,
  title,
  thumbnailUrl,
  chapters,
  sections = [],
  layout = "stacked",
  videoPageHref,
  youtubeUrl,
}: VideoPlayerWithChaptersProps) {
  const [startSeconds, setStartSeconds] = useState(0);
  const [jumpCount, setJumpCount] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const hasChapters = chapters.length > 0;
  const hasSections = !hasChapters && sections.length > 0;
  const showSidebar = layout === "sidebar" && (hasChapters || hasSections);

  const player = (
    <LiteYouTubeEmbed
      key={`${videoId}-${startSeconds}-${jumpCount}`}
      videoId={videoId}
      title={title}
      thumbnailUrl={thumbnailUrl}
      startSeconds={startSeconds}
      autoActivate={jumpCount > 0}
    />
  );

  if (showSidebar) {
    return (
      <section
        aria-label="Video and chapters"
        className="grid gap-5 lg:grid-cols-12 lg:items-start"
      >
        <div className="min-w-0 space-y-2 lg:col-span-7">
          {player}
        </div>

        <aside className="wooty-card min-w-0 flex flex-col p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-line pb-2.5">
            <div className="flex items-center gap-2">
              {hasChapters ? (
                <ListVideo
                  className="h-4 w-4 text-gold"
                  aria-hidden="true"
                />
              ) : (
                <BookOpen
                  className="h-4 w-4 text-gold"
                  aria-hidden="true"
                />
              )}
              <h2 className="font-display text-base font-bold text-ink">
                {hasChapters ? "Video chapters" : "Guide chapters"}
              </h2>
            </div>
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-semibold text-muted">
              {hasChapters ? chapters.length : sections.length}
            </span>
          </div>

          {hasChapters ? (
            <ol className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {chapters.map((chapter, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <li key={`${chapter.timestamp}-${chapter.label}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setStartSeconds(chapter.seconds);
                        setJumpCount((n) => n + 1);
                        setActiveIndex(idx);
                      }}
                      className={`flex w-full items-baseline gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors sm:text-sm ${
                        isActive
                          ? "border-gold bg-purple/15 text-ink"
                          : "border-line bg-surface-2 text-ink hover:border-purple"
                      }`}
                    >
                      <span className="shrink-0 font-mono text-xs font-semibold text-purple">
                        {chapter.timestamp}
                      </span>
                      <span className="leading-snug">{chapter.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <ol className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {sections.map((section, idx) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex w-full items-baseline gap-2.5 rounded-xl border border-line bg-surface-2 px-3 py-2 text-left text-xs text-ink transition-colors hover:border-purple sm:text-sm"
                  >
                    <span className="shrink-0 font-mono text-xs font-semibold text-purple">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-snug">{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          )}

          {(videoPageHref || youtubeUrl) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-xs">
              {videoPageHref ? (
                <Link
                  href={videoPageHref}
                  className="font-semibold text-purple hover:underline"
                >
                  Open full video page →
                </Link>
              ) : (
                <span className="text-muted">Paired video walkthrough</span>
              )}
              {youtubeUrl && (
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-muted hover:text-ink"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </aside>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {player}

      {hasChapters && (
        <section className="wooty-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <ListVideo className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">Chapters</h2>
          </div>
          <ol className="grid gap-2 sm:grid-cols-2">
            {chapters.map((chapter, idx) => {
              const isActive = activeIndex === idx;
              return (
                <li key={`${chapter.timestamp}-${chapter.label}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setStartSeconds(chapter.seconds);
                      setJumpCount((n) => n + 1);
                      setActiveIndex(idx);
                    }}
                    className={`flex w-full items-baseline gap-2.5 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                      isActive
                        ? "border-gold bg-purple/15 text-ink"
                        : "border-line bg-surface-2 text-ink hover:border-purple"
                    }`}
                  >
                    <span className="shrink-0 font-mono text-xs font-semibold text-purple">
                      {chapter.timestamp}
                    </span>
                    <span className="text-ink">{chapter.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
