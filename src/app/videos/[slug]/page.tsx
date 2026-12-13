import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ExternalLink,
  Puzzle,
  Zap,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import {
  getAddonDataBySlug,
  getGuideDataBySlug,
  getGuidesData,
  getSiteData,
  getVideoNoteDataById,
  getVideoNotesData,
} from "@/lib/data";
import { fetchYouTubeVideos, getVideoBySlug } from "@/lib/youtube";
import { formatVideoSeoTitle, getGameName } from "@/lib/games";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CommentsSection } from "@/components/CommentsSection";
import { VideoPlayerWithChapters } from "@/components/VideoPlayerWithChapters";
import { VideoCard } from "@/components/VideoCard";
import { MdxContent } from "@/components/MdxContent";

export const revalidate = 300;

export async function generateStaticParams() {
  const [siteData, videoNotes] = await Promise.all([
    getSiteData(),
    getVideoNotesData(),
  ]);
  const { videos } = await fetchYouTubeVideos({
    currentGame: siteData.currentGame,
    videoNotes,
  });
  return videos.map((video) => ({ slug: video.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [siteData, videoNotes] = await Promise.all([
    getSiteData(),
    getVideoNotesData(),
  ]);
  const { video } = await getVideoBySlug(slug, {
    currentGame: siteData.currentGame,
    videoNotes,
  });
  if (!video) {
    return { title: "Video not found" };
  }

  return {
    title: formatVideoSeoTitle(video.cleanTitle, video.game, siteData.gamesCtx),
    description: video.excerpt,
    openGraph: {
      type: "video.other",
      title: video.cleanTitle,
      description: video.excerpt,
      images: [{ url: video.thumbnailUrl }],
    },
  };
}

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [siteData, videoNotes, allGuides] = await Promise.all([
    getSiteData(),
    getVideoNotesData(),
    getGuidesData(),
  ]);
  const { video, related } = await getVideoBySlug(slug, {
    currentGame: siteData.currentGame,
    videoNotes,
  });
  if (!video) notFound();

  const videoNote = await getVideoNoteDataById(video.id);

  // Pair guide from explicit video note OR from any guide referencing this videoId
  const pairedGuide =
    (videoNote?.frontmatter.guideSlug
      ? await getGuideDataBySlug(videoNote.frontmatter.guideSlug)
      : null) ??
    allGuides.find((g) => g.frontmatter.videoId === video.id) ??
    null;

  const mentionedAddon = videoNote?.frontmatter.addonSlug
    ? await getAddonDataBySlug(videoNote.frontmatter.addonSlug)
    : /wooty\s*portals/i.test(`${video.title} ${video.description}`)
      ? await getAddonDataBySlug("wooty-portals")
      : null;

  const formattedDate = video.publishedAt
    ? new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(video.publishedAt))
    : "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.cleanTitle,
    description: videoNote?.frontmatter.summary || video.excerpt,
    thumbnailUrl: [video.thumbnailUrl],
    uploadDate: video.publishedAt,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    contentUrl: video.url,
    publisher: {
      "@type": "Organization",
      name: siteConfig.brand.displayName,
    },
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Link
        href="/videos"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to all videos</span>
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-purple/40 bg-purple/10 px-2.5 py-0.5 text-xs font-semibold text-purple">
              {getGameName(video.game, siteData.gamesCtx)}
            </span>
            {video.isShort && (
              <span className="inline-flex items-center gap-1 rounded-full border border-outline bg-gold px-2.5 py-0.5 text-xs font-bold text-[#1c1338]">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                Short
              </span>
            )}
            {video.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-muted"
              >
                {topic}
              </span>
            ))}
          </div>

          <BookmarkButton
            itemType="video"
            itemSlug={video.slug}
            itemTitle={video.cleanTitle}
            itemGame={video.game}
          />
        </div>

        <h1 className="text-2xl font-bold leading-tight text-ink sm:text-4xl">
          {video.cleanTitle}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
          {formattedDate && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <time dateTime={video.publishedAt}>{formattedDate}</time>
            </span>
          )}
          <span>Channel: {siteConfig.videosSection.shortLabel}</span>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-purple hover:underline"
          >
            <span>Watch on YouTube</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      <VideoPlayerWithChapters
        videoId={video.id}
        title={video.cleanTitle}
        thumbnailUrl={video.thumbnailUrl}
        chapters={video.chapters}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {videoNote && (
            <section className="wooty-card p-6">
              <div className="mb-2 flex items-center gap-2">
                <h2 className="text-lg font-bold text-ink">Written summary</h2>
                {videoNote.frontmatter.draft && (
                  <span className="rounded-md bg-warn/20 px-2 py-0.5 text-[11px] font-bold text-warn">
                    DRAFT
                  </span>
                )}
              </div>
              <p className="mb-3 text-sm text-muted">
                {videoNote.frontmatter.summary}
              </p>
              <MdxContent source={videoNote.content} />
            </section>
          )}

          <section className="wooty-card p-6">
            <h2 className="text-lg font-bold text-ink">Video description</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">
              {video.description || "No description provided on YouTube."}
            </p>
          </section>
        </div>

        <aside className="space-y-5">
          {pairedGuide && (
            <section className="wooty-card p-5">
              <div className="flex items-center gap-2 text-blue">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <h2 className="text-base font-bold text-ink">Paired guide</h2>
              </div>
              <p className="mt-2 text-sm font-semibold text-ink">
                {pairedGuide.frontmatter.title}
              </p>
              <p className="mt-1 text-xs text-muted">
                {pairedGuide.frontmatter.summary}
              </p>
              <Link
                href={`/guides/${pairedGuide.frontmatter.slug}`}
                className="wooty-btn-gold mt-4 w-full px-4 py-2 text-sm"
              >
                Read written guide
              </Link>
            </section>
          )}

          {mentionedAddon && (
            <section className="wooty-card p-5">
              <div className="flex items-center gap-2 text-purple">
                <Puzzle className="h-4 w-4" aria-hidden="true" />
                <h2 className="text-base font-bold text-ink">
                  Featured add-on
                </h2>
              </div>
              <p className="mt-2 text-sm font-semibold text-ink">
                {mentionedAddon.frontmatter.name}
              </p>
              <p className="mt-1 text-xs text-muted">
                {mentionedAddon.frontmatter.tagline}
              </p>
              <Link
                href={`/addons/${mentionedAddon.frontmatter.slug}`}
                className="wooty-btn-cream mt-4 w-full px-4 py-2 text-sm"
              >
                View add-on page
              </Link>
            </section>
          )}
        </aside>
      </div>

      <CommentsSection targetType="video" targetSlug={video.slug} />

      {related.length > 0 && (
        <section className="space-y-4 border-t border-line pt-8">
          <h2 className="text-2xl font-bold text-ink">Related videos</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <VideoCard key={item.id} video={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
