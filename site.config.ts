export const siteConfig = {
  brand: {
    name: "wootywoot",
    displayName: "wootywoot.com",
    domain: "wootywoot.com",
    url: "https://wootywoot.com",
    cheer: "Wooty woot!",
    tagline: "Free, open-source add-ons and guides for WoW Forever.",
    description:
      "Home of the Wooty add-on suite for WoW Forever, Guides for Gamers YouTube videos, written guides, and the Wooty community.",
    // Andrew's character is a troll mage, not an owl. "Wooty woot" is a cheer.
    mascot: "troll" as const,
    authorName: "Andrew",
  },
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
      "Fan site, not affiliated with Blizzard Entertainment. World of Warcraft and WoW are trademarks of Blizzard Entertainment, Inc.",
  },
} as const;

export type SiteConfig = typeof siteConfig;
