import type { Metadata } from "next";
import Link from "next/link";
import {
  Compass,
  ExternalLink,
  Map as MapIcon,
  ScrollText,
  Sparkles,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: "WoW Forever Resources & Tools",
  description:
    "Curated WoW Forever links, Wooty add-on references, and planned web tools like interactive WoW Forever maps and portal checklists.",
};

const VERIFIED_LINKS = [
  {
    title: "Wooty Portals on CurseForge",
    description:
      "Official CurseForge project (#1830078) for installing and updating Wooty Portals on WoW Forever 1.60.1.",
    href: "https://www.curseforge.com/wow/addons/wooty-portals",
    tag: "CurseForge",
  },
  {
    title: "Wooty Portals Public Source (MIT)",
    description:
      "Public GitHub repository for reading the released Lua source and opening contributor pull requests.",
    href: "https://github.com/itsandyd/wooty-portals",
    tag: "GitHub",
  },
  {
    title: `${siteConfig.videosSection.shortLabel} on YouTube`,
    description:
      "Full WoW Forever dungeon comparisons, class tuning breakdowns, leveling tips, and Shorts.",
    href: siteConfig.videosSection.channelUrl,
    tag: "YouTube",
  },
  {
    title: `${siteConfig.community.discordServerName} Discord Server`,
    description:
      "Chat with other WoW Forever players, report add-on bugs, and follow Wooty Lockpicking and upcoming releases.",
    href: siteConfig.community.discordInviteUrl,
    tag: "Discord",
  },
];

const PLANNED_TOOLS = [
  {
    title: "Interactive WoW Forever Maps",
    status: "Planned (Phase 2)",
    description:
      "Web port of the GFG video pipeline's WoW map tool (tools/wow_maps) for quick dungeon entrances, flight paths, and inn pickups.",
    icon: MapIcon,
  },
  {
    title: "Mage Portal & Liminal Passage Reference",
    status: "Planned (Phase 2)",
    description:
      "Quick-reference portal city list, supported Liminal Passage inns, and Wooty Portals placeholder reference (%destination%, %location%, %subzone%).",
    icon: Compass,
  },
  {
    title: "Dungeon Loot & Set Tracker",
    status: "Planned (Phase 2)",
    description:
      "Filterable drop table paired with the Guides for Gamers dungeon videos once GFG bot populates verified drop data.",
    icon: ScrollText,
  },
];

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-purple">
          Links &amp; Utilities
        </p>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          WoW Forever Resources
        </h1>
        <p className="max-w-2xl text-base text-muted">
          Verified links for the Wooty add-on suite and channel, plus the
          lightweight browser tools planned for after v1 launch.
        </p>
      </header>

      <section aria-labelledby="curated-links-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 id="curated-links-heading" className="text-2xl font-bold text-ink">
            Official &amp; Verified Links
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {VERIFIED_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-card group flex flex-col justify-between gap-3 p-5 transition-transform duration-150 hover:-translate-y-0.5 hover:border-purple"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-purple">
                    {item.tag}
                  </span>
                  <ExternalLink
                    className="h-4 w-4 text-muted transition-colors group-hover:text-ink"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-lg font-bold text-ink group-hover:text-purple">
                  {item.title}
                </h3>
                <p className="text-sm text-muted">{item.description}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="planned-tools-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-blue" aria-hidden="true" />
          <h2 id="planned-tools-heading" className="text-2xl font-bold text-ink">
            Upcoming Web Tools
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {PLANNED_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <article key={tool.title} className="wooty-card space-y-3 p-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-2 text-blue">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-warn/15 px-2.5 py-0.5 text-[11px] font-bold text-warn">
                    {tool.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-ink">{tool.title}</h3>
                <p className="text-sm text-muted">{tool.description}</p>
              </article>
            );
          })}
        </div>

        <div className="wooty-card flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">
            <strong className="text-ink">TODO:</strong> Curate additional
            community WoW Forever calculators, databases, and talent planners
            approved by Andrew and the GFG bot.
          </p>
          <Link
            href="/community"
            className="wooty-btn-surface shrink-0 px-4 py-2 text-sm"
          >
            Suggest a resource in Discord
          </Link>
        </div>
      </section>
    </div>
  );
}
