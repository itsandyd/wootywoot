import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  GitPullRequest,
  MessageSquare,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import { WootyLogo } from "@/components/BrandMarks";

export const metadata: Metadata = {
  title: "Wooty Community",
  description:
    "Join the Wooty Discord, learn how to build a Wooty-family WoW Forever add-on, or submit your community add-on for listing.",
};

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-purple">
          {siteConfig.brand.cheer} Hang Out &amp; Build Together
        </p>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          The Wooty Community
        </h1>
        <p className="max-w-2xl text-base text-muted">
          The {siteConfig.community.discordServerName} Discord is home base for
          add-on feedback, bug reports, video ideas, and community-built WoW
          Forever add-ons.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Discord Card */}
        <section className="wooty-grad-purple flex flex-col justify-between rounded-3xl border-[3px] border-outline p-6 text-cream shadow-lg sm:p-8">
          <div className="space-y-4">
            <WootyLogo
              size={64}
              className="rounded-2xl shadow-[0_0_0_3px_#140e1c]"
            />
            <h2 className="text-2xl font-bold text-cream">
              Join the {siteConfig.community.discordServerName} Discord
            </h2>
            <p className="text-sm text-[#e8dcff]">
              Drop into <code>#general</code>, follow release news in{" "}
              <code>#announcements</code>, or check in on{" "}
              <code>#wooty-lockpicking</code> and other community projects.
            </p>
          </div>

          <div className="mt-6">
            <a
              href={siteConfig.community.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-btn-gold px-5 py-3 text-base"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Join Wooty Discord</span>
            </a>
          </div>
        </section>

        {/* Build a Wooty add-on Card */}
        <section className="wooty-card flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-outline bg-gold text-[#1c1338]">
              <Wrench className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold text-ink">
              Build a Wooty Add-on
            </h2>
            <p className="text-sm text-muted">
              Want to make a focused WoW Forever add-on under the Wooty banner
              (like LJay&apos;s Wooty Lockpicking)? Read our developer guide for
              the Wooty logo system, naming tips, and open-source checklist.
            </p>
          </div>

          <div className="mt-6">
            <Link
              href="/community/build"
              className="wooty-btn-cream px-5 py-3 text-sm"
            >
              <span>Read the dev guide</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      {/* Submit your add-on */}
      <section className="wooty-card space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <GitPullRequest className="h-5 w-5 text-purple" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-ink">Submit your add-on</h2>
        </div>

        <p className="max-w-3xl text-sm text-muted">
          Approved community add-ons live right alongside official releases in{" "}
          <code>content/addons/</code> with <code>official: false</code> and
          author credits — no backend or database required.
        </p>

        <ol className="grid gap-4 text-sm sm:grid-cols-3">
          <li className="rounded-xl border border-line bg-surface-2 p-4">
            <span className="font-display text-xs font-bold uppercase text-purple">
              Step 1
            </span>
            <h3 className="mt-1 font-bold text-ink">Share in Discord</h3>
            <p className="mt-1 text-xs text-muted">
              Introduce your add-on in the Wooty Discord with what it does, its
              CurseForge link, and your preferred credit line.
            </p>
          </li>
          <li className="rounded-xl border border-line bg-surface-2 p-4">
            <span className="font-display text-xs font-bold uppercase text-purple">
              Step 2
            </span>
            <h3 className="mt-1 font-bold text-ink">MDX listing PR</h3>
            <p className="mt-1 text-xs text-muted">
              Once Andrew approves the listing, it becomes a single MDX file in{" "}
              <code>content/addons/</code> with your links and credits.
            </p>
          </li>
          <li className="rounded-xl border border-line bg-surface-2 p-4">
            <span className="font-display text-xs font-bold uppercase text-purple">
              Step 3
            </span>
            <h3 className="mt-1 font-bold text-ink">Live in the suite</h3>
            <p className="mt-1 text-xs text-muted">
              Your add-on gets its own <code>/addons/[slug]</code> page,
              CurseForge button, and automatic GitHub Releases changelog.
            </p>
          </li>
        </ol>

        <div className="flex items-start gap-3 rounded-xl border border-warn/40 bg-warn/10 p-4 text-xs text-muted">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-warn"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold text-warn">
              TODO (Plan Decision #6 — pending Andrew&apos;s approval):
            </p>
            <p>
              Finalize community listing rules (minimum bar, open-source /
              CurseForge requirement, credit wording with LJay) and wire the
              GitHub Issue Form URL once the <code>itsandyd/wootywoot</code>{" "}
              repository is created.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
