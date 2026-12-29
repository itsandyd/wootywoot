import type { Metadata } from "next";
import Link from "next/link";
import {
  Coffee,
  ExternalLink,
  Heart,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { hasTipJar, siteConfig } from "@/site.config";
import { buildAlternates } from "@/lib/metadata";
import { TrollMascot, WootyLogo } from "@/components/BrandMarks";

export const metadata: Metadata = {
  title: `About ${siteConfig.brand.displayName}`,
  description: `Meet ${siteConfig.brand.persona}, learn what 'Wooty woot!' is all about, and see the contributors behind the Wooty add-on family.`,
  alternates: buildAlternates("/about"),
};

export default function AboutPage() {
  const tipEnabled = hasTipJar();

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
          <h1 className="text-3xl font-bold text-cream sm:text-4xl">
            About {siteConfig.brand.displayName}
          </h1>
          <p className="text-sm text-[#e8dcff] sm:text-base">
            Hey, I&apos;m <strong>{siteConfig.brand.persona}</strong> — and my
            character is a <strong>troll</strong>. I built this site as one
            clean home for our{" "}
            <a
              href={siteConfig.videosSection.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gold underline underline-offset-2"
            >
              {siteConfig.videosSection.shortLabel} ({siteConfig.videosSection.handle})
            </a>{" "}
            YouTube videos, the Wooty add-on suite, and written guides for the
            games we play.
          </p>
        </div>
      </header>

      <section className="wooty-card space-y-4 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-ink">
          Why &ldquo;Wooty woot!&rdquo;?
        </h2>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          <strong>&ldquo;Wooty woot!&rdquo;</strong> is a cheer — the kind I
          throw out when a big drop lands or a run goes right. (For the record,
          my character is a <strong className="text-ink">troll</strong>.)
        </p>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          <code>{siteConfig.brand.domain}</code> brings together my{" "}
          <a
            href={siteConfig.videosSection.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-purple underline underline-offset-2"
          >
            {siteConfig.videosSection.shortLabel} YouTube channel
          </a>
          , written guides, open-source add-ons, and the{" "}
          <a
            href={siteConfig.community.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-purple underline underline-offset-2"
          >
            Wooty Discord
          </a>{" "}
          in one fast, dark-first hub.
        </p>
      </section>

      <section className="wooty-card space-y-4 p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-ink">Contributors &amp; Family</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface-2 p-4">
            <h3 className="font-bold text-ink">Wooty (Andrew)</h3>
            <p className="mt-1 text-xs text-muted">
              Creator of {siteConfig.brand.displayName} &amp; host of the{" "}
              {siteConfig.videosSection.shortLabel} ({siteConfig.videosSection.handle})
              YouTube channel.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface-2 p-4">
            <h3 className="font-bold text-ink">LJay</h3>
            <p className="mt-1 text-xs text-muted">
              Community author of Wooty Lockpicking (coming soon).
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface-2 p-4">
            <h3 className="font-bold text-ink">Khromium</h3>
            <p className="mt-1 text-xs text-muted">
              Community contributor sharing Wooty Portals ideas and features.
            </p>
          </div>
        </div>
      </section>

      <section className="wooty-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <WootyLogo
            size={44}
            className="shrink-0 rounded-xl shadow-[0_0_0_2px_#140e1c]"
          />
          <div>
            <h2 className="text-lg font-bold text-ink">Come say hi</h2>
            <p className="text-xs text-muted">
              Questions, bug reports, or add-on ideas? We hang out on Discord.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={siteConfig.community.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wooty-btn-gold px-4 py-2 text-sm"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Wooty Discord</span>
          </a>
          <a
            href={siteConfig.community.githubRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wooty-btn-surface px-4 py-2 text-sm"
          >
            <span>Contribute on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Link href="/addons" className="wooty-btn-cream px-4 py-2 text-sm">
            Explore add-ons
          </Link>
          {tipEnabled && (
            <Link
              href={siteConfig.support.tipPath}
              className="wooty-btn-surface px-4 py-2 text-sm"
            >
              <Coffee className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Tip Jar</span>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
