export interface GameConfig {
  readonly id: string;
  readonly name: string;
}

export const games: readonly GameConfig[] = [
  {
    id: "wow-forever",
    name: "WoW Forever",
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
    tagline: "Add-ons, videos, and guides for the games we play.",
    description:
      "Wooty: open-source add-ons, Guides for Gamers YouTube videos, written guides, and community tools for the games we play.",
    // Andrew's character is a troll, not an owl. "Wooty woot" is a cheer.
    mascot: "troll" as const,
    authorName: "Andrew",
  },
  games,
  currentGame,
  videosSection: {
    label: "Guides for Gamers on YouTube",
    shortLabel: "Guides for Gamers",
    // Verified channel ID — note: @GuidesForGamers is a different channel.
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
    // TODO: Point to the GitHub Issue Form once the wootywoot repo is created and Andrew approves community listing rules.
    addonSubmitUrl: null as string | null,
  },
  nav: [
    { label: "Add-ons", href: "/addons" },
    { label: "Videos", href: "/videos" },
    { label: "Guides", href: "/guides" },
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
