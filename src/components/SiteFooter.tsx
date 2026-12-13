import Link from "next/link";
import { siteConfig } from "@/site.config";
import { WootyLogo } from "@/components/BrandMarks";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <WootyLogo
                size={34}
                className="rounded-lg shadow-[0_0_0_2px_#140e1c]"
              />
              <span className="font-display text-lg font-bold text-ink">
                {siteConfig.brand.displayName}
              </span>
            </Link>
            <p className="text-sm text-muted">
              {siteConfig.brand.cheer} Free, open-source add-ons for WoW
              Forever, {siteConfig.videosSection.shortLabel} videos, written
              guides, and the {siteConfig.community.discordServerName} community.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            <Link href="/addons" className="text-muted hover:text-ink">
              Add-ons
            </Link>
            <Link href="/videos" className="text-muted hover:text-ink">
              Videos
            </Link>
            <Link href="/guides" className="text-muted hover:text-ink">
              Guides
            </Link>
            <Link href="/resources" className="text-muted hover:text-ink">
              Resources
            </Link>
            <Link href="/community" className="text-muted hover:text-ink">
              Community
            </Link>
            <Link href="/about" className="text-muted hover:text-ink">
              About
            </Link>
            <a
              href={siteConfig.community.githubProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-ink"
            >
              GitHub
            </a>
            <a
              href={siteConfig.videosSection.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-ink"
            >
              YouTube
            </a>
            <a
              href={siteConfig.community.curseForgeAuthorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-ink"
            >
              CurseForge
            </a>
            <Link href="/rss.xml" className="text-muted hover:text-ink">
              RSS
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-line pt-6 text-xs text-muted">
          <p>{siteConfig.legal.fanSiteDisclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
