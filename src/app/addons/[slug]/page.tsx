import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  ImageIcon,
  ShieldCheck,
  Terminal,
  Users,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import {
  getAddonDataBySlug,
  getAddonsData,
  getGuideDataBySlug,
  getSiteData,
} from "@/lib/data";
import { formatAddonSeoTitle, getGameName } from "@/lib/games";
import { fetchGitHubReleases } from "@/lib/github";
import { AddonLogo } from "@/components/BrandMarks";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CommentsSection } from "@/components/CommentsSection";
import { CurseForgeButton } from "@/components/CurseForgeButton";
import { MdxContent } from "@/components/MdxContent";

export const revalidate = 300;

const THEME_GRADIENTS = {
  portals: "wooty-grad-portals",
  lockpicking: "wooty-grad-lockpicking",
  wooty: "wooty-grad-purple",
} as const;

export async function generateStaticParams() {
  const addons = await getAddonsData();
  return addons.map((doc) => ({ slug: doc.frontmatter.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [siteData, addon] = await Promise.all([
    getSiteData(),
    getAddonDataBySlug(slug),
  ]);
  if (!addon) {
    return { title: "Add-on not found" };
  }

  return {
    title: formatAddonSeoTitle(
      addon.frontmatter.name,
      addon.frontmatter.game,
      siteData.gamesCtx,
    ),
    description: addon.frontmatter.tagline,
  };
}

export default async function AddonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [siteData, doc] = await Promise.all([
    getSiteData(),
    getAddonDataBySlug(slug),
  ]);
  if (!doc) notFound();

  const { frontmatter: addon, content } = doc;
  const gameName = getGameName(addon.game, siteData.gamesCtx);
  const githubReleases = await fetchGitHubReleases(addon.githubRepo);
  const relatedGuides = (
    await Promise.all(
      addon.relatedGuideSlugs.map((guideSlug) => getGuideDataBySlug(guideSlug)),
    )
  ).filter((g): g is NonNullable<typeof g> => g !== null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: addon.name,
    applicationCategory: "GameApplication",
    operatingSystem: "Windows, macOS",
    softwareVersion: addon.version ?? undefined,
    description: addon.tagline,
    url: `${siteConfig.brand.url}/addons/${addon.slug}`,
    downloadUrl: addon.curseForgeUrl ?? undefined,
    author: {
      "@type": "Person",
      name: addon.author,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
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
        href="/addons"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All Wooty add-ons</span>
      </Link>

      {/* Banner */}
      <header
        className={`${THEME_GRADIENTS[addon.theme]} rounded-3xl border-[3px] border-outline p-6 text-cream shadow-lg sm:p-8`}
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 sm:items-center">
            <AddonLogo
              variant={addon.logo}
              size={80}
              className="shrink-0 rounded-2xl shadow-[0_0_0_3px_#140e1c]"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {addon.official ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-outline bg-gold px-2.5 py-0.5 text-xs font-bold text-[#1c1338]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Official Wooty Add-on
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-outline bg-cream px-2.5 py-0.5 text-xs font-bold text-[#1c1338]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Community Add-on
                  </span>
                )}
                {addon.status === "coming-soon" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-cream/30 bg-black/40 px-2.5 py-0.5 text-xs font-semibold text-cream">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Coming soon
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-bold text-cream sm:text-4xl">
                {addon.name}
              </h1>
              <p className="max-w-xl text-sm text-[#e8dcff] sm:text-base">
                {addon.tagline}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/15 pt-5">
          {addon.curseForgeUrl ? (
            <CurseForgeButton
              href={addon.curseForgeUrl}
              label="Download on CurseForge"
              size="lg"
            />
          ) : (
            <span className="inline-flex items-center gap-2 rounded-xl border-2 border-outline bg-cream/90 px-4 py-2.5 font-display text-sm font-bold text-[#1c1338]">
              <Clock className="h-4 w-4" aria-hidden="true" />
              CurseForge link TODO (coming soon)
            </span>
          )}

          {addon.githubRepo && (
            <a
              href={`https://github.com/${addon.githubRepo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-btn-cream px-4 py-2.5 text-sm"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>GitHub Source</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs text-cream/90 sm:ml-auto">
            <BookmarkButton
              itemType="addon"
              itemSlug={addon.slug}
              itemTitle={addon.name}
              itemGame={addon.game}
            />
            {addon.version && (
              <span className="rounded-lg bg-black/35 px-2.5 py-1 font-semibold">
                v{addon.version}
              </span>
            )}
            {addon.gameVersion ? (
              <span className="rounded-lg bg-black/35 px-2.5 py-1">
                {addon.gameVersion}
              </span>
            ) : (
              <span className="rounded-lg bg-black/35 px-2.5 py-1">
                {gameName}
              </span>
            )}
            {addon.license && (
              <span className="rounded-lg bg-black/35 px-2.5 py-1">
                {addon.license} License
              </span>
            )}
            {addon.curseForgeId && (
              <span className="rounded-lg bg-black/35 px-2.5 py-1 font-mono">
                CF #{addon.curseForgeId}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Column */}
        <div className="space-y-8 lg:col-span-2">
          {/* What it does */}
          {addon.highlights.length > 0 && (
            <section className="wooty-card p-6">
              <h2 className="text-xl font-bold text-ink">What it does</h2>
              <ul className="mt-4 space-y-2.5">
                {addon.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-good"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* MDX Details */}
          <section className="wooty-card p-6">
            <MdxContent source={content} />
          </section>

          {/* Screenshots placeholder (honest TODO) */}
          <section className="wooty-card p-6">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-purple" aria-hidden="true" />
              <h2 className="text-xl font-bold text-ink">Screenshots &amp; GIFs</h2>
            </div>
            <div className="mt-4 rounded-xl border border-dashed border-line bg-surface-2 p-6 text-center text-sm text-muted">
              <p className="font-semibold text-ink">
                TODO: Approved in-game screenshots coming soon
              </p>
              <p className="mt-1">
                No fabricated UI mockups are shown here. Real {gameName}{" "}
                captures will be added once approved for web release.
              </p>
            </div>
          </section>

          {/* Changelog (GitHub Releases with fallback to vault release notes) */}
          <section className="wooty-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-ink">Changelog</h2>
              {addon.githubRepo && (
                <a
                  href={`https://github.com/${addon.githubRepo}/releases`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-purple hover:underline"
                >
                  <span>GitHub Releases</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            {githubReleases.length > 0 ? (
              <div className="mt-4 space-y-3">
                {githubReleases.map((release, idx) => (
                  <details
                    key={release.id}
                    open={idx === 0}
                    className="rounded-xl border border-line bg-surface-2 p-4"
                  >
                    <summary className="flex cursor-pointer items-center justify-between gap-2 font-display font-bold text-ink">
                      <span>{release.name}</span>
                      <span className="font-mono text-xs text-muted">
                        {release.publishedAt.slice(0, 10)}
                      </span>
                    </summary>
                    <div className="mt-3 whitespace-pre-wrap text-sm text-muted">
                      {release.body || "See full notes on GitHub."}
                    </div>
                  </details>
                ))}
              </div>
            ) : addon.fallbackChangelog.length > 0 ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-muted">
                  Showing verified CurseForge release history from project notes
                  (GitHub Releases will populate here automatically once tags are
                  published on <code>{addon.githubRepo}</code>).
                </p>
                {addon.fallbackChangelog.map((rel, idx) => (
                  <details
                    key={rel.version}
                    open={idx === 0}
                    className="rounded-xl border border-line bg-surface-2 p-4"
                  >
                    <summary className="flex cursor-pointer items-center justify-between gap-2 font-display font-bold text-ink">
                      <span>
                        v{rel.version} — {rel.summary}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted">
                        {rel.date}
                      </span>
                    </summary>
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
                      {rel.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No releases published yet.
              </p>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Slash commands */}
          {addon.commands.length > 0 && (
            <section className="wooty-card p-5">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-gold" aria-hidden="true" />
                <h2 className="text-lg font-bold text-ink">Slash commands</h2>
              </div>
              <dl className="mt-3 space-y-2.5 text-xs">
                {addon.commands.map((item) => (
                  <div
                    key={item.cmd}
                    className="rounded-lg border border-line bg-surface-2 p-2.5"
                  >
                    <dt className="font-mono font-semibold text-purple">
                      {item.cmd}
                    </dt>
                    <dd className="mt-0.5 text-muted">{item.description}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Credits */}
          <section className="wooty-card p-5">
            <h2 className="text-lg font-bold text-ink">Credits</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {addon.credits.map((credit) => (
                <li
                  key={credit.name}
                  className="rounded-lg border border-line bg-surface-2 p-3"
                >
                  <div className="font-semibold text-ink">{credit.name}</div>
                  <div className="text-xs text-muted">{credit.role}</div>
                </li>
              ))}
            </ul>
          </section>

          {/* Related Guides */}
          {relatedGuides.length > 0 && (
            <section className="wooty-card p-5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue" aria-hidden="true" />
                <h2 className="text-lg font-bold text-ink">Related guides</h2>
              </div>
              <ul className="mt-3 space-y-2">
                {relatedGuides.map((guide) => (
                  <li key={guide.frontmatter.slug}>
                    <Link
                      href={`/guides/${guide.frontmatter.slug}`}
                      className="block rounded-lg border border-line bg-surface-2 p-3 text-sm font-semibold text-ink hover:border-purple hover:text-purple"
                    >
                      {guide.frontmatter.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Open TODOs */}
          {addon.todos.length > 0 && (
            <section className="rounded-2xl border border-warn/40 bg-warn/10 p-5">
              <div className="flex items-center gap-2 text-warn">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h2 className="text-base font-bold">Open TODOs for this page</h2>
              </div>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-muted">
                {addon.todos.map((todo) => (
                  <li key={todo}>{todo}</li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <CommentsSection targetType="addon" targetSlug={addon.slug} />
    </div>
  );
}
