import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  FileEdit,
  Puzzle,
  User,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import {
  getAddonDataBySlug,
  getGuideDataBySlug,
  getGuidesData,
  getSiteData,
} from "@/lib/data";
import { getGameName } from "@/lib/games";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CommentsSection } from "@/components/CommentsSection";
import { LiteYouTubeEmbed } from "@/components/LiteYouTubeEmbed";
import { MdxContent } from "@/components/MdxContent";

export const revalidate = 300;

export async function generateStaticParams() {
  const guides = await getGuidesData();
  return guides.map((guide) => ({ slug: guide.frontmatter.slug }));
}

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

  return {
    title: guide.frontmatter.title,
    description: guide.frontmatter.summary,
  };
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
  const relatedAddons = (
    await Promise.all(
      fm.relatedAddonSlugs.map((addonSlug) => getAddonDataBySlug(addonSlug)),
    )
  ).filter((a): a is NonNullable<typeof a> => a !== null);

  const jsonLd = {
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

  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Link
        href="/guides"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to all guides</span>
      </Link>

      {fm.draft && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border-2 border-warn/50 bg-warn/12 p-4 text-sm"
        >
          <FileEdit
            className="mt-0.5 h-5 w-5 shrink-0 text-warn"
            aria-hidden="true"
          />
          <div>
            <p className="font-display font-bold text-warn">
              Draft placeholder guide
            </p>
            <p className="mt-0.5 text-muted">
              This guide is currently a starter draft. Open <code>[TODO]</code>{" "}
              sections will be filled in as full write-ups are published.
            </p>
          </div>
        </div>
      )}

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
        <p className="text-base text-muted">{fm.summary}</p>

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
        <section className="space-y-2">
          <LiteYouTubeEmbed videoId={fm.videoId} title={fm.title} />
          <p className="text-right text-xs text-muted">
            <Link
              href={`/videos/${fm.videoId}`}
              className="font-semibold text-purple hover:underline"
            >
              Open full video page with chapters →
            </Link>
          </p>
        </section>
      )}

      <div className="wooty-card p-6 sm:p-8">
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

      {fm.todos.length > 0 && (
        <section className="rounded-2xl border border-warn/40 bg-warn/10 p-5">
          <div className="flex items-center gap-2 text-warn">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-bold">Open TODOs for this guide</h2>
          </div>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-muted">
            {fm.todos.map((todo) => (
              <li key={todo}>{todo}</li>
            ))}
          </ul>
        </section>
      )}

      <CommentsSection targetType="guide" targetSlug={fm.slug} />
    </article>
  );
}
