import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  GitPullRequest,
  MessageSquare,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/site.config";
import { getSiteData } from "@/lib/data";
import { buildAlternates } from "@/lib/metadata";
import { WootyLogo } from "@/components/BrandMarks";
import { CommunitySubmitForm } from "@/components/CommunitySubmitForm";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Wooty Community",
  description:
    "Join the Wooty Discord, learn how to build a Wooty-family add-on, or submit your community project, tool, or guide idea.",
  alternates: buildAlternates("/community"),
};

export default async function CommunityPage() {
  const siteData = await getSiteData();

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
          The {siteConfig.community.discordServerName} Discord and member hub
          are home base for video ideas, bug reports, feedback, and
          community-built projects.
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
              Want to make a focused add-on or tool under the Wooty banner (like
              LJay&apos;s Wooty Lockpicking)? Read our developer guide for the
              Wooty logo system, naming tips, and open-source checklist.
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

      {/* Live Convex submission form */}
      <section className="wooty-card space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <GitPullRequest className="h-5 w-5 text-purple" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-ink">
            Submit an add-on, tool, or idea
          </h2>
        </div>

        <p className="max-w-3xl text-sm text-muted">
          Have a community add-on, useful web resource, or guide topic to share?
          Send it straight into the review queue with your Wooty account.
        </p>

        <CommunitySubmitForm
          games={siteData.games}
          defaultGame={siteData.currentGame}
        />
      </section>
    </div>
  );
}
