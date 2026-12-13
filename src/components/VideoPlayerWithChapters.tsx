"use client";

import { useState } from "react";
import { ListVideo } from "lucide-react";
import type { VideoChapter } from "@/lib/youtube";
import { LiteYouTubeEmbed } from "@/components/LiteYouTubeEmbed";

interface VideoPlayerWithChaptersProps {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  chapters: VideoChapter[];
}

export function VideoPlayerWithChapters({
  videoId,
  title,
  thumbnailUrl,
  chapters,
}: VideoPlayerWithChaptersProps) {
  const [startSeconds, setStartSeconds] = useState(0);
  const [jumpCount, setJumpCount] = useState(0);

  return (
    <div className="space-y-6">
      <LiteYouTubeEmbed
        key={`${videoId}-${startSeconds}-${jumpCount}`}
        videoId={videoId}
        title={title}
        thumbnailUrl={thumbnailUrl}
        startSeconds={startSeconds}
        autoActivate={jumpCount > 0}
      />

      {chapters.length > 0 && (
        <section className="wooty-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <ListVideo className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">Chapters</h2>
          </div>
          <ol className="grid gap-2 sm:grid-cols-2">
            {chapters.map((chapter) => (
              <li key={`${chapter.timestamp}-${chapter.label}`}>
                <button
                  type="button"
                  onClick={() => {
                    setStartSeconds(chapter.seconds);
                    setJumpCount((n) => n + 1);
                  }}
                  className="flex w-full items-baseline gap-2.5 rounded-xl border border-line bg-surface-2 px-3 py-2 text-left text-sm transition-colors hover:border-purple"
                >
                  <span className="shrink-0 font-mono text-xs font-semibold text-purple">
                    {chapter.timestamp}
                  </span>
                  <span className="text-ink">{chapter.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
