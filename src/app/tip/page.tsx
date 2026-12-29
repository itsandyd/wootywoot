import type { Metadata } from "next";
import {
  CheckCircle2,
  Coffee,
  CreditCard,
  ExternalLink,
  Heart,
  Info,
  MessageSquare,
  Play,
  Sparkles,
} from "lucide-react";
import { getTipJarUrl, siteConfig } from "@/site.config";
import { buildAlternates, NOINDEX_ROBOTS } from "@/lib/metadata";
import { TrollMascot } from "@/components/BrandMarks";

export function generateMetadata(): Metadata {
  const tipUrl = getTipJarUrl();

  if (!tipUrl) {
    return {
      title: "Tip Jar",
      description: `Everything on ${siteConfig.brand.displayName} is 100% free. The optional tip jar isn't live yet.`,
      robots: NOINDEX_ROBOTS,
    };
  }

  return {
    title: "Tip Jar",
    description: `Everything on ${siteConfig.brand.displayName} — videos, guides, and open-source add-ons — is 100% free. Optional one-time tips via ${siteConfig.support.providerName} help support future projects with zero paywalls or perks.`,
    alternates: buildAlternates(siteConfig.support.tipPath),
  };
}

export default function TipPage() {
  const tipUrl = getTipJarUrl();

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <header className="wooty-grad-purple flex flex-col items-start gap-6 rounded-3xl border-[3px] border-outline p-6 text-cream shadow-lg sm:flex-row sm:items-center sm:p-8">
        <TrollMascot
          size={128}
          className="shrink-0 drop-shadow-[0_6px_18px_rgba(12,6,28,0.45)]"
        />
        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-gold px-3 py-0.5 font-display text-xs font-bold text-[#1c1338]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {siteConfig.brand.cheer}
          </span>
          <h1 className="text-3xl font-bold text-cream sm:text-4xl">Tip Jar</h1>
          <p className="text-sm text-[#e8dcff] sm:text-base">
            Everything on <strong>{siteConfig.brand.displayName}</strong> —
            videos, written guides, and open-source add-ons — is{" "}
            <strong>100% free</strong>.
          </p>
        </div>
      </header>

      {tipUrl ? (
        <section className="wooty-card space-y-6 p-6 sm:p-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Coffee className="h-5 w-5 text-gold" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-ink">Leave a tip</h2>
            </div>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              If a video, guide, or add-on saved you time and you want to say
              thanks, you can drop an optional one-time tip on{" "}
              {siteConfig.support.providerName}.
            </p>
          </div>

          <div>
            <a
              href={tipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-btn-gold px-5 py-3 text-base"
            >
              <Coffee className="h-4 w-4" aria-hidden="true" />
              <span>Open Tip Jar on {siteConfig.support.providerName}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <ul className="space-y-3 border-t border-line pt-5 text-sm text-muted">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-good"
                aria-hidden="true"
              />
              <span>
                <strong className="text-ink">Voluntary one-time tip</strong> —
                nothing is paywalled or unlocked in any add-on, guide, or video.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CreditCard
                className="mt-0.5 h-4 w-4 shrink-0 text-purple"
                aria-hidden="true"
              />
              <span>
                <strong className="text-ink">
                  Processed securely by {siteConfig.support.providerName} &amp;
                  Stripe
                </strong>{" "}
                — card, Apple Pay, and Google Pay supported; no account
                required.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-blue"
                aria-hidden="true"
              />
              <span>
                Tips are voluntary gifts, not tax-deductible donations.
              </span>
            </li>
          </ul>
        </section>
      ) : (
        <section className="wooty-card space-y-3 p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-ink">
              Tip jar isn&apos;t live yet
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            The optional tip jar isn&apos;t active yet. Everything on{" "}
            <code>{siteConfig.brand.domain}</code> — videos, written guides, and
            open-source add-ons — is already 100% free to use and share.
          </p>
        </section>
      )}

      <section className="wooty-card space-y-4 p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-ink">Free ways to help</h2>
        </div>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          You never need to spend a cent to support what we build. Watching a
          video, sharing a guide, or opening an issue on GitHub helps just as
          much.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <a
            href={siteConfig.videosSection.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wooty-btn-surface px-4 py-2 text-sm"
          >
            <Play className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>Subscribe on YouTube</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
          </a>
          <a
            href={siteConfig.community.githubRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wooty-btn-surface px-4 py-2 text-sm"
          >
            <span>Star / PR on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
          </a>
          <a
            href={siteConfig.community.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wooty-btn-cream px-4 py-2 text-sm"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Join Wooty Discord</span>
          </a>
        </div>
      </section>
    </div>
  );
}
