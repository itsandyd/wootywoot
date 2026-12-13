import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  MessageSquare,
  Play,
  Sparkles,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import { getAllAddons, getAllGuides } from "@/lib/content";
import { fetchYouTubeVideos } from "@/lib/youtube";
import {
  WootyLockpickingLogo,
  WootyLogo,
  WootyPortalsLogo,
} from "@/components/BrandMarks";
import { AddonCard } from "@/components/AddonCard";
import { VideoCard } from "@/components/VideoCard";
import { CurseForgeButton } from "@/components/CurseForgeButton";

export const revalidate = 3600;

export default async function HomePage() {
  const addons = getAllAddons();
  const guides = getAllGuides();
  const { videos, error: videoError } = await fetchYouTubeVideos();

  const wootyPortals = addons.find((a) => a.frontmatter.slug === "wooty-portals");
  const latestLongVideos = videos.filter((v) => !v.isShort);
  const featuredVideos = (
    latestLongVideos.length >= 3 ? latestLongVideos : videos
  ).slice(0, 3);
  const newestVideo = featuredVideos[0] ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero */}
      <section className="wooty-grad-purple relative overflow-hidden rounded-3xl border-[3px] border-outline p-6 text-cream shadow-[0_12px_36px_rgba(12,6,28,0.45)] sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#69ccf0]/15 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-outline bg-gold px-3 py-1 font-display text-xs font-bold text-[#1c1338]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{siteConfig.brand.cheer} WoW Forever Hub</span>
            </div>

            <h1 className="text-3xl font-bold leading-tight text-cream sm:text-5xl">
              {siteConfig.brand.cheer} Add-ons and guides for WoW Forever
            </h1>

            <p className="max-w-xl text-base text-[#e8dcff] sm:text-lg">
              Free, open-source add-ons from the Wooty family, plus the latest{" "}
              {siteConfig.videosSection.shortLabel} YouTube videos, written
              guides, and community resources.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {wootyPortals?.frontmatter.curseForgeUrl ? (
                <CurseForgeButton
                  href={wootyPortals.frontmatter.curseForgeUrl}
                  label="Get Wooty Portals"
                  size="lg"
                />
              ) : (
                <Link
                  href="/addons/wooty-portals"
                  className="wooty-btn-gold px-5 py-3 text-base"
                >
                  Get Wooty Portals
                </Link>
              )}

              <Link
                href={newestVideo ? `/videos/${newestVideo.slug}` : "/videos"}
                className="wooty-btn-cream px-5 py-3 text-base"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Watch latest video</span>
              </Link>
            </div>
          </div>

          {/* Family Logo Trio from the plan */}
          <div className="flex items-center gap-3 self-start lg:self-center">
            <WootyLogo
              size={76}
              className="rounded-2xl shadow-[0_0_0_3px_#140e1c] sm:h-24 sm:w-24"
            />
            <WootyPortalsLogo
              size={76}
              className="rounded-2xl shadow-[0_0_0_3px_#140e1c] sm:h-24 sm:w-24"
            />
            <WootyLockpickingLogo
              size={76}
              className="rounded-2xl shadow-[0_0_0_3px_#140e1c] sm:h-24 sm:w-24"
            />
          </div>
        </div>
      </section>

      {/* Spotlight Add-ons */}
      <section aria-labelledby="spotlight-addons-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-purple">
              Spotlight add-ons
            </p>
            <h2
              id="spotlight-addons-heading"
              className="mt-1 text-2xl font-bold text-ink sm:text-3xl"
            >
              The Wooty Add-on Suite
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

          {/* Third spotlight card: Build your own (from wireframe) */}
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
                Making a WoW Forever add-on? Join the Wooty family with our logo
                kit, naming conventions, and open-source starter tips.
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

      {/* Latest Videos */}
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
              Latest WoW Forever Videos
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

      {/* Guides + Community split */}
      <section className="grid gap-5 lg:grid-cols-3">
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
                Browse all →
              </Link>
            </div>
            <h2 className="mt-1 text-2xl font-bold text-ink">
              Guides &amp; Checklists
            </h2>
            <p className="mt-1 text-sm text-muted">
              Second-monitor MDX guides paired with our videos and add-ons.
            </p>

            <ul className="mt-5 space-y-3">
              {guides.map((guide) => (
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
                        {guide.frontmatter.draft && (
                          <span className="rounded-md bg-warn/20 px-2 py-0.5 text-[11px] font-bold text-warn">
                            DRAFT
                          </span>
                        )}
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
          </div>
        </div>

        <aside className="wooty-grad-purple flex flex-col justify-between rounded-2xl border-2 border-outline p-6 text-cream shadow-lg">
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-gold">
              Community
            </p>
            <h2 className="text-2xl font-bold text-cream">
              Join the {siteConfig.community.discordServerName} Discord
            </h2>
            <p className="text-sm text-[#e8dcff]">
              Report bugs, suggest features, follow Wooty Portals &amp; Wooty
              Lockpicking updates, or share your own WoW Forever add-on.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <a
              href={siteConfig.community.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-btn-gold w-full px-4 py-2.5 text-sm"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Join Discord</span>
            </a>
            <Link
              href="/community"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cream/90 hover:text-gold"
            >
              <span>Made an add-on? Submit it</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
