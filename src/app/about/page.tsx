import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ExternalLink,
  Heart,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import { TrollMascot, WootyLogo } from "@/components/BrandMarks";

export const metadata: Metadata = {
  title: "About wootywoot.com",
  description:
    "Meet Andrew (a WoW Forever troll mage), learn what 'Wooty woot!' is all about, and see the contributors behind the Wooty add-on family.",
};

export default function AboutPage() {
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
            Built for WoW Forever players by Andrew — a Horde{" "}
            <strong>troll mage</strong> who got tired of wrestling chat windows
            while opening portals, and wanted one clean home for the Wooty
            add-on suite and our YouTube guides.
          </p>
        </div>
      </header>

      <section className="wooty-card space-y-4 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-ink">
          Why &ldquo;Wooty woot!&rdquo;?
        </h2>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          <strong>&ldquo;Wooty woot!&rdquo;</strong> is a cheer — the kind you
          throw out when a clean dungeon drop lands or a portal opens right on
          time. (And yes, for the record: Andrew&apos;s character is a{" "}
          <strong className="text-ink">troll mage</strong>, not an owl!)
        </p>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          <code>wootywoot.com</code> brings together our open-source WoW Forever
          add-ons, the{" "}
          <a
            href={siteConfig.videosSection.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-purple underline underline-offset-2"
          >
            {siteConfig.videosSection.shortLabel} YouTube channel
          </a>
          , written MDX guides, and the{" "}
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
            <h3 className="font-bold text-ink">Andrew</h3>
            <p className="mt-1 text-xs text-muted">
              Creator of Wooty Portals (troll mage) &amp; host of the WoW
              Forever videos.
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

        <div className="flex items-start gap-2.5 rounded-xl border border-warn/40 bg-warn/10 p-3.5 text-xs text-muted">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-warn"
            aria-hidden="true"
          />
          <span>
            <strong className="text-warn">TODO:</strong> Confirm final
            contributor credit wording with LJay, Khromium, and Andrew before
            public launch.
          </span>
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
            href={siteConfig.community.githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wooty-btn-surface px-4 py-2 text-sm"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Link href="/addons" className="wooty-btn-cream px-4 py-2 text-sm">
            Explore add-ons
          </Link>
        </div>
      </section>
    </div>
  );
}
