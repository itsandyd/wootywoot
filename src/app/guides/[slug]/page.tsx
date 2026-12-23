import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  Puzzle,
  User,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import { extractGuideSections } from "@/lib/content";
import {
  getAddonDataBySlug,
  getGuideDataBySlug,
  getSiteData,
  getVideoNotesData,
} from "@/lib/data";
import { getGameName } from "@/lib/games";
import { getGuideDownloadPack } from "@/lib/guide-downloads";
import {
  buildBreadcrumbJsonLd,
  buildGuideMetadata,
  serializeJsonLd,
} from "@/lib/metadata";
import { getVideoBySlug } from "@/lib/youtube";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CommentsSection } from "@/components/CommentsSection";
import { GuideQuickSummary } from "@/components/GuideQuickSummary";
import { MdxContent } from "@/components/MdxContent";
import { VideoPlayerWithChapters } from "@/components/VideoPlayerWithChapters";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuideDataBySlug(slug);
  if (!guide) {
    return { title: "Guide not found" };
  }

  return buildGuideMetadata({
    slug: guide.frontmatter.slug,
    title: guide.frontmatter.title,
    description: guide.frontmatter.summary,
    updatedAt: guide.frontmatter.updatedAt,
  });
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [siteData, guide] = await Promise.all([
    getSiteData(),
    getGuideDataBySlug(slug),
  ]);
  if (!guide) notFound();

  const { frontmatter: fm, content } = guide;
  const downloadPack = getGuideDownloadPack(fm.slug);
  const sections = extractGuideSections(content);

  const [relatedAddons, pairedVideoResult] = await Promise.all([
    Promise.all(
      fm.relatedAddonSlugs.map((addonSlug) => getAddonDataBySlug(addonSlug)),
    ).then((items) =>
      items.filter((a): a is NonNullable<typeof a> => a !== null),
    ),
    fm.videoId
      ? getVideoNotesData()
          .then((videoNotes) =>
            getVideoBySlug(fm.videoId!, {
              currentGame: siteData.currentGame,
              videoNotes,
            }),
          )
          .catch(() => null)
      : Promise.resolve(null),
  ]);

  const pairedVideo = pairedVideoResult?.video ?? null;
  const videoChapters =
    fm.videoChapters && fm.videoChapters.length > 0
      ? fm.videoChapters
      : (pairedVideo?.chapters ?? []);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: fm.title,
    description: fm.summary,
    dateModified: fm.updatedAt,
    author: {
      "@type": "Person",
      name: fm.author,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.brand.displayName,
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: fm.title, path: `/guides/${fm.slug}` },
  ]);

  return (
    <article className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(articleJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />

      <Link
        href="/guides"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to all guides</span>
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full border border-purple/40 bg-purple/10 px-3 py-0.5 text-xs font-semibold text-purple">
              {getGameName(fm.game, siteData.gamesCtx)}
            </span>
            <span className="inline-block rounded-full border border-line bg-surface-2 px-3 py-0.5 text-xs font-semibold text-muted">
              {fm.topic}
            </span>
          </div>

          <BookmarkButton
            itemType="guide"
            itemSlug={fm.slug}
            itemTitle={fm.title}
            itemGame={fm.game}
          />
        </div>
        <h1 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">
          {fm.title}
        </h1>
        <p className="max-w-3xl text-base text-muted">{fm.summary}</p>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            {fm.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Updated {fm.updatedAt}
          </span>
          <span>{fm.readingTime}</span>
        </div>
      </header>

      {fm.videoId && (
        <VideoPlayerWithChapters
          videoId={fm.videoId}
          title={fm.title}
          thumbnailUrl={pairedVideo?.thumbnailUrl}
          chapters={videoChapters}
          sections={sections}
          layout="sidebar"
          videoPageHref={pairedVideo ? `/videos/${fm.videoId}` : undefined}
          youtubeUrl={`https://www.youtube.com/watch?v=${fm.videoId}`}
        />
      )}

      <GuideQuickSummary
        tldr={fm.tldr}
        callouts={fm.callouts}
        inGameCallout={fm.inGameCallout}
      />

      {downloadPack && (
        <section
          aria-labelledby="guide-download-pack-heading"
          className="wooty-grad-purple rounded-2xl border-2 border-outline p-6 text-cream shadow-lg"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-gold">
                {downloadPack.eyebrow}
              </p>
              <h2
                id="guide-download-pack-heading"
                className="text-xl font-bold text-cream sm:text-2xl"
              >
                {downloadPack.title}
              </h2>
              <p className="max-w-xl text-sm text-[#e8dcff]">
                {downloadPack.description}
              </p>
            </div>

            <a
              href={downloadPack.href}
              download={downloadPack.filename}
              className="wooty-btn-gold shrink-0 px-5 py-2.5 text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{downloadPack.buttonLabel}</span>
            </a>
          </div>

          <div className="mt-5 border-t border-cream/15 pt-4">
            <p className="text-xs font-semibold text-[#d7c6ff]">
              Includes {downloadPack.files.length} files:
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {downloadPack.files.map((file) => (
                <li
                  key={file}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cream/20 bg-black/25 px-2.5 py-1 font-mono text-xs text-cream"
                >
                  <FileText
                    className="h-3.5 w-3.5 text-gold"
                    aria-hidden="true"
                  />
                  <span>{file}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <div className="wooty-card min-w-0 p-5 sm:p-8">
        <MdxContent source={content} />
      </div>

      {relatedAddons.length > 0 && (
        <section className="wooty-card p-6">
          <div className="flex items-center gap-2">
            <Puzzle className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">Related Wooty add-on</h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {relatedAddons.map((addon) => (
              <Link
                key={addon.frontmatter.slug}
                href={`/addons/${addon.frontmatter.slug}`}
                className="wooty-btn-cream px-4 py-2 text-sm"
              >
                {addon.frontmatter.name}
                {addon.frontmatter.version
                  ? ` v${addon.frontmatter.version}`
                  : ""}
              </Link>
            ))}
          </div>
        </section>
      )}

      <CommentsSection targetType="guide" targetSlug={fm.slug} />
    </article>
  );
}
