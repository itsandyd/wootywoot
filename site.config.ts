export interface GameConfig {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
}

export const games: readonly GameConfig[] = [
  {
    id: "wow-forever",
    name: "WoW Forever",
    description:
      "Add-ons, video breakdowns, dungeon guides, and web tools for WoW Forever.",
  },
];

export const currentGame = "wow-forever";

export const siteConfig = {
  brand: {
    name: "wootywoot",
    displayName: "wootywoot.com",
    domain: "wootywoot.com",
    url: "https://wootywoot.com",
    cheer: "Wooty woot!",
    tagline: "Videos, guides, and tools for the games we play.",
    description:
      "Wooty: YouTube videos, written guides, open-source add-ons, and a gaming community for whatever we're playing next.",
    // Andrew's character is a troll, not an owl. "Wooty woot" is a cheer.
    mascot: "troll" as const,
    authorName: "Andrew",
  },
  games,
  currentGame,
  videosSection: {
    label: "Wooty on YouTube",
    shortLabel: "Wooty",
    channelId: "UChDpX4gfvDFT9qeEeaC6VMg",
    channelUrl: "https://www.youtube.com/channel/UChDpX4gfvDFT9qeEeaC6VMg",
    rssUrl:
      "https://www.youtube.com/feeds/videos.xml?channel_id=UChDpX4gfvDFT9qeEeaC6VMg",
    revalidateSeconds: 3600,
    rssLimit: 15,
  },
  community: {
    discordInviteUrl: "https://discord.gg/kUDCVyyY2u",
    discordServerName: "Wooty",
    githubProfileUrl: "https://github.com/itsandyd",
    curseForgeAuthorUrl: "https://www.curseforge.com/wow/addons/wooty-portals",
    addonSubmitUrl: null as string | null,
  },
  nav: [
    { label: "Videos", href: "/videos" },
    { label: "Guides", href: "/guides" },
    { label: "Add-ons", href: "/addons" },
    { label: "Resources", href: "/resources" },
    { label: "Community", href: "/community" },
    { label: "About", href: "/about" },
  ],
  legal: {
    fanSiteDisclaimer:
      "Independent fan site, not affiliated with Blizzard Entertainment or any game publisher. World of Warcraft, WoW, and other game names are trademarks of their respective owners.",
  },
} as const;

export type SiteConfig = typeof siteConfig;
