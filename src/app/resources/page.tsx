import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { getGames, getNowPlayingLabel, hasMultipleGames } from "@/lib/games";
import { NowPlayingBadge } from "@/components/GameFilterBar";
import {
  ResourcesCatalogClient,
  type PlannedToolItem,
  type ResourceLinkItem,
} from "@/components/ResourcesCatalogClient";

export const metadata: Metadata = {
  title: "Resources & Tools",
  description:
    "Curated Wooty links, add-on references, and planned web tools for the games we play.",
};

const VERIFIED_LINKS: readonly ResourceLinkItem[] = [
  {
    title: "Wooty Portals on CurseForge",
    description:
      "Official CurseForge project (#1830078) for installing and updating Wooty Portals on WoW Forever 1.60.1.",
    href: "https://www.curseforge.com/wow/addons/wooty-portals",
    tag: "CurseForge",
    game: "wow-forever",
  },
  {
    title: "Wooty Portals Public Source (MIT)",
    description:
      "Public GitHub repository for reading the released Lua source and opening contributor pull requests.",
    href: "https://github.com/itsandyd/wooty-portals",
    tag: "GitHub",
    game: "wow-forever",
  },
  {
    title: `${siteConfig.videosSection.shortLabel} on YouTube`,
    description:
      "Full video guides, breakdowns, tips, and Shorts for the games we play.",
    href: siteConfig.videosSection.channelUrl,
    tag: "YouTube",
    game: "all",
  },
  {
    title: `${siteConfig.community.discordServerName} Discord Server`,
    description:
      "Hang out with the Wooty community, report add-on bugs, and follow Wooty Lockpicking and upcoming releases.",
    href: siteConfig.community.discordInviteUrl,
    tag: "Discord",
    game: "all",
  },
];

const PLANNED_TOOLS: readonly PlannedToolItem[] = [
  {
    title: "Interactive WoW Forever Maps",
    status: "Planned (Phase 2)",
    description:
      "Web port of the GFG video pipeline's WoW map tool (tools/wow_maps) for quick dungeon entrances, flight paths, and inn pickups.",
    icon: "map",
    game: "wow-forever",
  },
  {
    title: "Mage Portal & Liminal Passage Reference",
    status: "Planned (Phase 2)",
    description:
      "Quick-reference portal city list, supported Liminal Passage inns, and Wooty Portals placeholder reference (%destination%, %location%, %subzone%).",
    icon: "compass",
    game: "wow-forever",
  },
  {
    title: "Dungeon Loot & Set Tracker",
    status: "Planned (Phase 2)",
    description:
      "Filterable drop table paired with the Guides for Gamers dungeon videos once GFG bot populates verified drop data.",
    icon: "scroll",
    game: "wow-forever",
  },
];

export default function ResourcesPage() {
  const games = getGames();
  const multiGame = hasMultipleGames();

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-purple">
            Links &amp; Utilities
          </p>
          {!multiGame && <NowPlayingBadge label={getNowPlayingLabel()} />}
        </div>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Resources &amp; Tools
        </h1>
        <p className="max-w-2xl text-base text-muted">
          Verified links for the Wooty add-on suite and channel, plus the
          lightweight browser tools planned for after v1 launch.
        </p>
      </header>

      <ResourcesCatalogClient
        links={VERIFIED_LINKS}
        plannedTools={PLANNED_TOOLS}
        games={games}
        showGameFilter={multiGame}
      />
    </div>
  );
}
