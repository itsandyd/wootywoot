import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  MessageSquare,
  Play,
  Puzzle,
  Sparkles,
  UserPlus,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import {
  getAddonsData,
  getGuidesData,
  getSiteData,
  getVideoNotesData,
} from "@/lib/data";
import { getCurrentGame, getNowPlayingLabel } from "@/lib/games";
import {
  buildAlternates,
  buildHomeJsonLd,
  serializeJsonLd,
} from "@/lib/metadata";
import { fetchYouTubeVideos } from "@/lib/youtube";
import { WootyLogo } from "@/components/BrandMarks";
import { AddonCard } from "@/components/AddonCard";
import { VideoCard } from "@/components/VideoCard";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: buildAlternates("/"),
};

export default async function HomePage() {
  const [siteData, addons, guides, videoNotes] = await Promise.all([
    getSiteData(),
    getAddonsData(),
    getGuidesData(),
    getVideoNotesData(),
  ]);

  const { videos, error: videoError } = await fetchYouTubeVideos({
    currentGame: siteData.currentGame,
    videoNotes,
  });

  const currentGame = getCurrentGame(siteData.gamesCtx);
  const nowPlayingLabel = getNowPlayingLabel(siteData.gamesCtx);

  const latestLongVideos = videos.filter((v) => !v.isShort);
  const featuredVideos = (
    latestLongVideos.length >= 3 ? latestLongVideos : videos
  ).slice(0, 3);
  const newestVideo = featuredVideos[0] ?? null;
  const featuredGuides = guides.slice(0, 4);
  const browseGuidesLabel =
    guides.length > 4 ? `Browse all (${guides.length}) →` : "Browse all →";
  const homeJsonLd = buildHomeJsonLd();

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(homeJsonLd),
        }}
      />
      {/* Hero — Wooty Gaming Brand + Live Now Playing Snapshot */}
      <section className="wooty-grad-purple relative overflow-hidden rounded-3xl border-[3px] border-outline p-6 text-cream shadow-[0_12px_36px_rgba(12,6,28,0.45)] sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#69ccf0]/15 blur-3xl"
        />
        <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-outline bg-gold px-3 py-1 font-display text-xs font-bold text-[#1c1338]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{siteConfig.brand.cheer}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/30 bg-black/30 px-3 py-1 text-xs font-semibold text-cream">
                <Gamepad2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>{nowPlayingLabel}</span>
              </span>
            </div>

            <h1 className="text-3xl font-bold leading-tight text-cream sm:text-5xl">
              {siteData.heroHeadline}
            </h1>

            <p className="max-w-xl text-base text-[#e8dcff] sm:text-lg">
              {siteData.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={newestVideo ? `/videos/${newestVideo.slug}` : "/videos"}
                className="wooty-btn-gold px-5 py-3 text-base"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Watch latest video</span>
              </Link>

              <Link
                href="/guides"
                className="wooty-btn-cream px-5 py-3 text-base"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Browse guides</span>
              </Link>
            </div>
          </div>

          {/* Right side: Game-neutral Wooty Live Hub card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border-2 border-outline bg-[#160f2b]/85 p-5 shadow-xl backdrop-blur-sm">
              <div className="flex items-center gap-3.5">
                <WootyLogo
                  size={56}
                  className="shrink-0 rounded-2xl shadow-[0_0_0_2.5px_#140e1c]"
                />
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-gold">
                    Current rotation
                  </p>
                  <p className="truncate font-display text-xl font-bold text-cream">
                    {currentGame.name}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <Link
                  href="/videos"
                  className="rounded-xl border border-cream/15 bg-white/5 p-3 transition-colors hover:border-gold/60 hover:bg-white/10"
                >
                  <div className="font-display text-2xl font-bold text-cream">
                    {videos.length}
                  </div>
                  <div className="text-[11px] font-semibold text-[#d7c6ff]">
                    Videos
                  </div>
                </Link>
                <Link
                  href="/guides"
                  className="rounded-xl border border-cream/15 bg-white/5 p-3 transition-colors hover:border-gold/60 hover:bg-white/10"
                >
                  <div className="font-display text-2xl font-bold text-cream">
                    {guides.length}
                  </div>
                  <div className="text-[11px] font-semibold text-[#d7c6ff]">
                    Guides
                  </div>
                </Link>
                <Link
                  href="/addons"
                  className="rounded-xl border border-cream/15 bg-white/5 p-3 transition-colors hover:border-gold/60 hover:bg-white/10"
                >
                  <div className="font-display text-2xl font-bold text-cream">
                    {addons.length}
                  </div>
                  <div className="text-[11px] font-semibold text-[#d7c6ff]">
                    Add-ons
                  </div>
                </Link>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-cream/15 pt-3.5 text-xs">
                <span className="text-[#d7c6ff]">
                  Save videos, comment &amp; submit projects
                </span>
                <Link
                  href="/sign-up"
                  className="inline-flex shrink-0 items-center gap-1 font-bold text-gold hover:underline"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Join free</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Videos — Primary content for every game */}
      <section aria-labelledby="latest-videos-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-purple">
              {siteConfig.videosSection.label}
            </p>
            <h2
              id="latest-videos-heading"
              className="mt-1 text-2xl font-bold text-ink sm:text-3xl"
            >
              Latest Videos
            </h2>
          </div>
          <Link
            href="/videos"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple hover:underline"
          >
            <span>All videos</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {featuredVideos.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="wooty-card p-6 text-sm text-muted">
            <p className="font-semibold text-ink">
              YouTube RSS feed is temporarily unreachable.
            </p>
            {videoError && <p className="mt-1 text-xs">{videoError}</p>}
            <a
              href={siteConfig.videosSection.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-btn-surface mt-4 px-4 py-2 text-sm"
            >
              Watch on YouTube
            </a>
          </div>
        )}
      </section>

      {/* Guides + Community & Accounts split */}
      <section className="grid items-start gap-5 lg:grid-cols-3">
        <div className="wooty-card flex flex-col justify-between p-6 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-xs uppercase tracking-widest text-purple">
                Written guides
              </p>
              <Link
                href="/guides"
                className="text-xs font-semibold text-purple hover:underline"
              >
                {browseGuidesLabel}
              </Link>
            </div>
            <h2 className="mt-1 text-2xl font-bold text-ink">
              Guides &amp; Checklists
            </h2>
            <p className="mt-1 text-sm text-muted">
              Second-monitor guides paired with our videos and tools.
            </p>

            {featuredGuides.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {featuredGuides.map((guide) => (
                  <li key={guide.frontmatter.slug}>
                    <Link
                      href={`/guides/${guide.frontmatter.slug}`}
                      className="group flex items-start justify-between gap-3 rounded-xl border border-line bg-surface-2 p-3.5 transition-colors hover:border-purple"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">
                            {guide.frontmatter.topic}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-ink group-hover:text-purple">
                          {guide.frontmatter.title}
                        </h3>
                        <p className="text-xs text-muted">
                          {guide.frontmatter.summary}
                        </p>
                      </div>
                      <BookOpen
                        className="mt-1 h-4 w-4 shrink-0 text-muted group-hover:text-purple"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-line bg-surface-2 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-ink">
                    Guides are on the way
                  </p>
                  <p className="text-xs text-muted">
                    Guides are on the way — watch the latest videos while the
                    first written breakdowns are being put together.
                  </p>
                </div>
                <Link
                  href="/videos"
                  className="wooty-btn-gold shrink-0 px-4 py-2 text-xs"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Watch videos</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        <aside className="wooty-grad-purple flex flex-col self-start rounded-2xl border-2 border-outline p-6 text-cream shadow-lg lg:sticky lg:top-24">
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-gold">
              Community
            </p>
            <h2 className="text-2xl font-bold text-cream">
              Hang out with {siteConfig.community.discordServerName}
            </h2>
            <p className="text-sm text-[#e8dcff]">
              Create a free account to bookmark videos and guides, join
              discussions, or hop into Discord to share ideas and projects.
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <Link href="/sign-up" className="wooty-btn-gold w-full px-4 py-2.5 text-sm">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Create free account</span>
            </Link>
            <a
              href={siteConfig.community.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-btn-cream w-full px-4 py-2.5 text-sm"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Join Discord</span>
            </a>
            <Link
              href="/community"
              className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-cream/90 hover:text-gold"
            >
              <span>Submit a project or resource</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </section>

      {/* Wooty Add-ons & Projects */}
      <section aria-labelledby="projects-addons-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-purple">
              Open-source projects
            </p>
            <h2
              id="projects-addons-heading"
              className="mt-1 flex items-center gap-2 text-2xl font-bold text-ink sm:text-3xl"
            >
              <Puzzle className="h-6 w-6 text-gold" aria-hidden="true" />
              <span>Wooty Add-ons &amp; Tools</span>
            </h2>
          </div>
          <Link
            href="/addons"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple hover:underline"
          >
            <span>All add-ons</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {addons.map((doc) => (
            <AddonCard key={doc.frontmatter.slug} addon={doc.frontmatter} />
          ))}

          {/* Build your own */}
          <article className="wooty-card flex flex-col overflow-hidden transition-transform duration-150 hover:-translate-y-0.5">
            <div className="wooty-grad-purple flex items-center gap-4 border-b-2 border-outline p-5 text-cream">
              <WootyLogo
                size={60}
                className="shrink-0 rounded-2xl shadow-[0_0_0_3px_#140e1c]"
              />
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-cream/30 bg-black/30 px-2 py-0.5 text-[11px] font-semibold text-cream">
                  <Wrench className="h-3 w-3" aria-hidden="true" />
                  Open source
                </span>
                <h3 className="mt-1 text-xl font-bold text-cream">
                  Build your own
                </h3>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <p className="text-sm text-muted">
                Making an add-on or tool? Join the Wooty family with our logo
                guidelines, naming conventions, and open-source starter tips.
              </p>
              <div>
                <Link
                  href="/community/build"
                  className="wooty-btn-cream px-4 py-2 text-sm"
                >
                  <span>How to build one</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
