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

export function parseTipJarUrl(raw: string | undefined | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || !trimmed.startsWith("https://")) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" || !parsed.hostname) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

export function getTipJarUrl(raw?: string | undefined | null): string | null {
  const value =
    arguments.length === 0 ? process.env.NEXT_PUBLIC_TIP_JAR_URL : raw;
  return parseTipJarUrl(value);
}

export function hasTipJar(raw?: string | undefined | null): boolean {
  return (arguments.length === 0 ? getTipJarUrl() : getTipJarUrl(raw)) !== null;
}

export const siteConfig = {
  brand: {
    name: "wootywoot",
    displayName: "WootyWoot.com",
    domain: "wootywoot.com",
    url: "https://wootywoot.com",
    persona: "Wooty from WootyWoot.com",
    cheer: "Wooty woot!",
    tagline: "Videos, guides, and tools for the games we play.",
    description:
      "Wooty from WootyWoot.com — YouTube videos on WootyWoot (@itswootywoot), written guides, open-source add-ons, and a gaming community for whatever we're playing next.",
    // Andrew's character is a troll, not an owl. "Wooty woot" is a cheer.
    mascot: "troll" as const,
    authorName: "Wooty",
  },
  games,
  currentGame,
  videosSection: {
    label: "WootyWoot on YouTube",
    shortLabel: "WootyWoot",
    handle: "@itswootywoot",
    channelId: "UChDpX4gfvDFT9qeEeaC6VMg",
    channelUrl: "https://www.youtube.com/@itswootywoot",
    rssUrl:
      "https://www.youtube.com/feeds/videos.xml?channel_id=UChDpX4gfvDFT9qeEeaC6VMg",
    revalidateSeconds: 3600,
    rssLimit: 15,
  },
  community: {
    discordInviteUrl: "https://discord.gg/kUDCVyyY2u",
    discordServerName: "Wooty",
    githubRepoUrl: "https://github.com/itsandyd/wootywoot",
    curseForgeAuthorUrl: "https://www.curseforge.com/wow/addons/wooty-portals",
    addonSubmitUrl: null as string | null,
  },
  support: {
    providerName: "Ko-fi",
    tipPath: "/tip",
    tipUrl: parseTipJarUrl(process.env.NEXT_PUBLIC_TIP_JAR_URL),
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
