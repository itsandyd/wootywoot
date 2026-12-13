"use client";

import { useMemo, useState } from "react";
import { Search, Zap } from "lucide-react";
import type { VideoItem, VideoTopic } from "@/lib/youtube";
import { VideoCard } from "@/components/VideoCard";

interface VideoCatalogClientProps {
  videos: VideoItem[];
}

export function VideoCatalogClient({ videos }: VideoCatalogClientProps) {
  const [selectedTopic, setSelectedTopic] = useState<VideoTopic | "All">("All");
  const [shortsMode, setShortsMode] = useState<"all" | "long" | "shorts">("all");
  const [query, setQuery] = useState("");

  const availableTopics = useMemo(() => {
    const counts = new Map<VideoTopic, number>();
    for (const v of videos) {
      for (const topic of v.topics) {
        counts.set(topic, (counts.get(topic) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([topic]) => topic);
  }, [videos]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return videos.filter((video) => {
      if (selectedTopic !== "All" && !video.topics.includes(selectedTopic)) {
        return false;
      }
      if (shortsMode === "long" && video.isShort) return false;
      if (shortsMode === "shorts" && !video.isShort) return false;
      if (needle) {
        const hay = `${video.cleanTitle} ${video.description}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [videos, selectedTopic, shortsMode, query]);

  return (
    <div className="space-y-6">
      <div className="wooty-card space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter videos by class, dungeon, or topic..."
              aria-label="Filter videos"
              className="w-full rounded-xl border border-line bg-surface-2 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-purple focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Video format filter"
            className="inline-flex rounded-xl border border-line bg-surface-2 p-1 text-xs font-semibold"
          >
            {(
              [
                { id: "all", label: "All uploads" },
                { id: "long", label: "Full videos" },
                { id: "shorts", label: "Shorts" },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setShortsMode(option.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition-colors ${
                  shortsMode === option.id
                    ? "border border-outline bg-gold text-[#1c1338]"
                    : "text-muted hover:text-ink"
                }`}
              >
                {option.id === "shorts" && (
                  <Zap className="h-3 w-3" aria-hidden="true" />
                )}
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopic("All")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              selectedTopic === "All"
                ? "border-2 border-outline bg-gold text-[#1c1338]"
                : "border border-line bg-surface-2 text-muted hover:border-purple hover:text-ink"
            }`}
          >
            All topics ({videos.length})
          </button>
          {availableTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                selectedTopic === topic
                  ? "border-2 border-outline bg-gold text-[#1c1338]"
                  : "border border-line bg-surface-2 text-muted hover:border-purple hover:text-ink"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="wooty-card p-8 text-center">
          <p className="font-display text-lg font-bold text-ink">
            No matching videos in the current feed
          </p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search or switching back to All uploads.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic("All");
              setShortsMode("all");
              setQuery("");
            }}
            className="wooty-btn-surface mt-4 px-4 py-2 text-sm"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
