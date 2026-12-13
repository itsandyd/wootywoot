"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

interface LiteYouTubeEmbedProps {
  videoId: string;
  title: string;
  thumbnailUrl?: string;
  startSeconds?: number;
  autoActivate?: boolean;
}

export function LiteYouTubeEmbed({
  videoId,
  title,
  thumbnailUrl,
  startSeconds = 0,
  autoActivate = false,
}: LiteYouTubeEmbedProps) {
  const [activated, setActivated] = useState(autoActivate);

  const poster =
    thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
    videoId,
  )}?autoplay=1&rel=0${startSeconds > 0 ? `&start=${startSeconds}` : ""}`;

  if (activated) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-outline bg-black shadow-lg">
        <iframe
          src={embedSrc}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActivated(true)}
      aria-label={`Play video: ${title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl border-2 border-outline bg-[#0d081a] text-left shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <Image
        src={poster}
        alt={title}
        fill
        sizes="(max-width: 1024px) 100vw, 800px"
        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#120c22]/85 via-[#120c22]/25 to-transparent" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-outline bg-gold text-[#1c1338] shadow-[0_4px_0_#140e1c] transition-transform duration-150 group-hover:scale-105">
          <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
        </span>
        <span className="rounded-full border border-outline/80 bg-[#120c22]/85 px-3 py-1 text-xs font-medium text-cream backdrop-blur-xs">
          Click to load YouTube player (privacy-enhanced embed)
        </span>
      </div>
    </button>
  );
}
