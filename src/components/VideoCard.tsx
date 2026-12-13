import Link from "next/link";
import Image from "next/image";
import { Play, Zap } from "lucide-react";
import type { VideoItem } from "@/lib/youtube";

function formatShortDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function VideoCard({
  video,
  gameName,
}: {
  video: VideoItem;
  gameName?: string;
}) {
  return (
    <article className="wooty-card group flex flex-col overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 hover:border-purple">
      <Link
        href={`/videos/${video.slug}`}
        className="relative block aspect-video w-full overflow-hidden border-b border-line bg-[#0d081a]"
      >
        <Image
          src={video.thumbnailUrl}
          alt={video.cleanTitle}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120c22]/80 via-transparent to-transparent" />
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          {video.isShort && (
            <span className="inline-flex items-center gap-1 rounded-full border border-outline bg-gold px-2 py-0.5 text-[11px] font-bold text-[#1c1338]">
              <Zap className="h-3 w-3" aria-hidden="true" />
              Short
            </span>
          )}
        </div>
        <span className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-outline bg-gold text-[#1c1338] shadow-[0_2px_0_#140e1c] transition-transform duration-150 group-hover:scale-105">
          <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            {gameName && (
              <span className="rounded-md border border-purple/40 bg-purple/10 px-2 py-0.5 text-[11px] font-semibold text-purple">
                {gameName}
              </span>
            )}
            {video.topics.slice(0, 2).map((topic) => (
              <span
                key={topic}
                className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted"
              >
                {topic}
              </span>
            ))}
          </div>
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-ink">
            <Link
              href={`/videos/${video.slug}`}
              className="hover:text-purple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {video.cleanTitle}
            </Link>
          </h3>
        </div>

        <div className="flex items-center justify-between text-xs text-muted">
          <time dateTime={video.publishedAt}>
            {formatShortDate(video.publishedAt)}
          </time>
          {video.chapters.length > 0 && (
            <span>{video.chapters.length} chapters</span>
          )}
        </div>
      </div>
    </article>
  );
}
