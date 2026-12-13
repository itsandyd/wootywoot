import { internalMutation } from "./_generated/server";

export const seedInitialData = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    const existingSettings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();

    if (!existingSettings) {
      await ctx.db.insert("siteSettings", {
        key: "main",
        currentGameId: "wow-forever",
        heroHeadline: "Wooty: videos, guides, and tools for the games we play.",
        heroSubtitle:
          "Watch our latest YouTube uploads, skim second-monitor guides, grab open-source Wooty add-ons, and hang out with the community.",
        youtubeChannelId: "UChDpX4gfvDFT9qeEeaC6VMg",
        youtubeChannelUrl:
          "https://www.youtube.com/channel/UChDpX4gfvDFT9qeEeaC6VMg",
        discordInviteUrl: "https://discord.gg/kUDCVyyY2u",
        updatedAt: now,
      });
    }

    const existingGame = await ctx.db
      .query("games")
      .withIndex("by_slug", (q) => q.eq("slug", "wow-forever"))
      .unique();

    if (!existingGame) {
      await ctx.db.insert("games", {
        slug: "wow-forever",
        name: "WoW Forever",
        description:
          "Add-ons, video breakdowns, dungeon guides, and web tools for WoW Forever.",
        active: true,
        order: 1,
      });
    }

    const existingPortals = await ctx.db
      .query("addons")
      .withIndex("by_slug", (q) => q.eq("slug", "wooty-portals"))
      .unique();

    if (!existingPortals) {
      await ctx.db.insert("addons", {
        slug: "wooty-portals",
        name: "Wooty Portals",
        game: "wow-forever",
        tagline:
          "Run a city portal shop or go On call for remote Liminal Passage pickups in WoW Forever.",
        status: "released",
        official: true,
        logo: "wooty-portals",
        theme: "portals",
        version: "2.1.2",
        releaseDate: "2026-12-11",
        gameVersion: "WoW Forever 1.60.1",
        license: "MIT",
        curseForgeId: 1830078,
        curseForgeUrl: "https://www.curseforge.com/wow/addons/wooty-portals",
        githubRepo: "itsandyd/wooty-portals",
        author: "Andrew",
        credits: [
          { name: "Andrew", role: "Author & maintainer" },
          {
            name: "Khromium",
            role: "Community contributor (TODO: confirm final credit wording with Andrew & Khromium when 2.3.0 ships)",
            todo: true,
          },
          {
            name: "Community testers",
            role: "TODO: add named testers with Andrew's approval",
            todo: true,
          },
        ],
        highlights: [
          "Two separate ways to sell: Open shop in a capital city, or go On call for remote Scroll of Liminal Passage pickups.",
          "Find a mage (/wooty) lets non-mages pick a destination, choose Meet in town or Pick me up, and call an on-call mage — or open an editable chat request.",
          "Origin-and-destination chat parsing skips people in another city, requests to your current city, and other mages' adverts, with custom keyword and ignore lists.",
          "Reads food and drink straight from your bags, lets you edit every whisper and yell, and includes a one-click AD channel advert button.",
          "Tracks earnings, invite-to-tip funnel, and top customers, with a realm/faction leaderboard synced over the hidden WootyNet channel.",
        ],
        commands: [
          {
            cmd: "/wooty",
            description: "Open the portal bar (mages) or Find a mage (non-mages).",
          },
          {
            cmd: "/wp open | close",
            description: "Open or close your city portal shop.",
          },
          {
            cmd: "/wp show | hide | reset",
            description: "Show, hide, or reset the Wooty Portals bar.",
          },
          {
            cmd: "/wp stats",
            description:
              "Open the Stats tab (earnings, funnel, demand, and leaderboard).",
          },
          {
            cmd: "/wp test <message>",
            description: "Test how the matcher reads a sample chat message.",
          },
          {
            cmd: "/wp spot <text>",
            description:
              "Append a spot note to %location% (for example, 'on top of the bank').",
          },
          {
            cmd: "/wooty new",
            description: "Reopen the What's new window.",
          },
          {
            cmd: "/wooty share off",
            description: "Opt out of sharing your totals on the leaderboard.",
          },
          {
            cmd: "/wooty net off",
            description: "Leave the hidden WootyNet data channel.",
          },
        ],
        fallbackChangelog: [
          {
            version: "2.1.2",
            date: "2026-12-11",
            summary:
              "Cleaner whisper routing and readable gold totals on the leaderboard (CurseForge file #10198482).",
            bullets: [
              "Skipped redundant leaderboard whispers to peers already reached over WootyNet or WootyPortals, eliminating 'No player named' chat spam for logged-off players.",
              "Formatted leaderboard gold totals as readable gold/silver/copper (e.g. 57g 40s) instead of decimal gold.",
              "Sized leaderboard pages dynamically to fill the open window.",
            ],
          },
          {
            version: "2.1.1",
            date: "2026-12-10",
            summary:
              "Automatic leaderboard sync via WootyNet and community links.",
            bullets: [
              "Added the hidden WootyNet data channel so players discover each other automatically without joining a visible chat channel.",
              "Turned leaderboard sharing on by default with a one-time notice and opt-out commands (/wooty share off, /wooty net off).",
              "Added Discord and YouTube community link buttons to the header.",
            ],
          },
          {
            version: "2.1.0",
            date: "2026-12-09",
            summary:
              "On call mode, Find a mage, and remote Scroll of Liminal Passage pickups.",
            bullets: [
              "Split city selling (Open shop) and remote travel (On call) into two mutually exclusive modes.",
              "Added destination-first Find a mage booking with Meet in town and Pick me up options, with no suggested tip shown to passengers.",
              "Styled the customer finder to match the Wooty bar and added scalable font support.",
            ],
          },
        ],
        todos: [
          "TODO: Add approved in-game screenshots and short GIFs of the portal bar, Find a mage window, and Stats tab.",
          "TODO: Publish GitHub Releases on itsandyd/wooty-portals so the changelog pulls live from GitHub Releases automatically.",
          "TODO: Confirm contributor and tester credit wording with Andrew and Khromium.",
          "TODO: Optional Phase 2 — add CURSEFORGE_API_KEY to show live download counts.",
        ],
        relatedGuideSlugs: ["selling-portals-with-wooty-portals"],
        relatedVideoIds: [],
        bodyMarkdown: `## Two ways to sell portals

Wooty Portals separates stationary city portal stands from travelling **Scroll of Liminal Passage** pickups so you never get pulled out of your shop by accident. You can only run one mode at a time — turning one on switches the other off.

### 1. Portal shop (stay in a capital city)

Click **Open shop** on the bar while standing in a portal city. Wooty watches your chosen chat channels for portal buyers, parses both where they are and where they want to go, and invites valid local buyers automatically. Click a portal button on the bar to cast the portal and yell your customizable announcement (right-click yells without casting).

### 2. Liminal Passage pickups (go to the player)

Click **On call** instead. Your town and destinations appear in **Find a mage** for players who aren't mages. A player resting at a remote inn can choose **Pick me up** and call you. Click **Accept** to invite them, then use your **Liminal Passage** button to travel to them and cast their portal back to a city. Both players need to be grouped and resting at an inn or capital, and you'll need a Scroll of Liminal Passage, a portal rune, and **Take remote rides with Liminal Passage** enabled in **Settings › General**.

## Not a mage? Use Find a mage

Type \`/wooty\` on any non-mage character to open **Find a mage**. Choose your destination, pick **Meet in town** or **Pick me up**, and click **Call** beside an on-call mage. If nobody is on call, click **Write a request** to open an editable request right in your native chat box — Wooty never forces a suggested tip amount on passengers.

## Install & setup

1. Install **Wooty Portals** through the CurseForge app or download the latest release zip from CurseForge.
2. Log in to **WoW Forever (1.60.1)** and run \`/wooty\` (or click the minimap icon) to open the first-run tour.
3. Under **Settings › Targeting**, pick the channels to watch, the portals you sell, and any custom keywords or ignored words.
4. Under **Settings › Messages**, customize your whispers, channel advert (\`AD\` button), and optional spot note (\`/wp spot on top of the bank\`).
5. Under **Settings › Food & Water**, tick any conjured food or drink currently in your bags to advertise and track orders.

> **Note on open source:** Wooty Portals is written from scratch under the MIT license. The public contributor mirror lives at \`itsandyd/wooty-portals\` on GitHub.`,
        order: 1,
      });
    }

    const existingLockpicking = await ctx.db
      .query("addons")
      .withIndex("by_slug", (q) => q.eq("slug", "wooty-lockpicking"))
      .unique();

    if (!existingLockpicking) {
      await ctx.db.insert("addons", {
        slug: "wooty-lockpicking",
        name: "Wooty Lockpicking",
        game: "wow-forever",
        tagline: "Community-made rogue lockbox tracker by LJay — coming soon.",
        status: "coming-soon",
        official: false,
        logo: "wooty-lockpicking",
        theme: "lockpicking",
        version: undefined,
        releaseDate: undefined,
        gameVersion: undefined,
        license: undefined,
        curseForgeId: undefined,
        curseForgeUrl: undefined,
        githubRepo: undefined,
        author: "LJay",
        credits: [
          {
            name: "LJay",
            role: "Author (TODO: confirm final credit wording with LJay before listing goes live)",
            todo: true,
          },
        ],
        highlights: [
          "Rogue lockbox tracker built by community member LJay.",
          "Part of the Wooty add-on family with its own steel-and-padlock Wooty logo.",
          "TODO: Add verified feature bullets once LJay shares the release summary.",
        ],
        commands: [],
        fallbackChangelog: [],
        todos: [
          "TODO: Confirm final credit wording and listing approval with LJay.",
          "TODO: Add version number, WoW Forever game version, and license once released.",
          "TODO: Add CurseForge project ID and download URL once published.",
          "TODO: Add GitHub repository link (if open source) and verified feature list.",
          "TODO: Add screenshots and install/usage notes.",
        ],
        relatedGuideSlugs: [],
        relatedVideoIds: [],
        bodyMarkdown: `## Coming soon

**Wooty Lockpicking** is a community-made rogue lockbox tracker created by **LJay**. It already has its own Wooty family mark — the steel radial gradient and gold padlock \`W\` — and its own channel in the Wooty Discord (\`#wooty-lockpicking\`).

## What is still needed before launch

To keep every listing accurate and honest, no unverified version numbers, commands, or CurseForge URLs have been invented here. Before this page flips from **Coming soon** to **Released**, we will fill in:

- Confirmed credit wording from LJay
- CurseForge project ID and download link
- Release version, supported game version, and license
- Verified feature summary, slash commands, and screenshots

Want updates or want to test it early? Hop into the **Wooty Discord** and check \`#wooty-lockpicking\`.`,
        order: 2,
      });
    }

    const existingDungeonGuide = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) => q.eq("slug", "wow-forever-dungeons-overview"))
      .unique();

    if (!existingDungeonGuide) {
      await ctx.db.insert("guides", {
        slug: "wow-forever-dungeons-overview",
        title: "DRAFT: Every New WoW Forever Dungeon Side by Side",
        game: "wow-forever",
        summary:
          "Draft placeholder written guide paired with the Wooty dungeon overview video. Full boss notes and drop tables to be added from the video script.",
        topic: "Dungeons",
        draft: true,
        updatedAt: "2026-12-13",
        author: "Wooty Team (Draft)",
        readingTime: "Draft · placeholder",
        videoId: "ibn3bfULyn4",
        relatedAddonSlugs: [],
        todos: [
          "TODO: Write the full dungeon comparison from the video script for ibn3bfULyn4.",
          "TODO: Add verified level ranges, boss summaries, and set-piece drop tables.",
          "TODO: Link related dungeon videos (such as Blackmaw Hold and Shaper's Terrace).",
        ],
        bodyMarkdown: `> **DRAFT PLACEHOLDER:** This is a starter guide demonstrating video-and-guide pairing on \`wootywoot.com\`. No unverified boss mechanics, level numbers, or loot tables have been invented here.

## Watch the paired video

The full side-by-side breakdown is embedded at the top of this page (**Every New WoW Forever Dungeon Side by Side: Levels, Bosses & What Drops**).

## Planned guide sections \`[TODO]\`

- **\`[TODO]\` Dungeon comparison table:** level bracket, location, boss count, and notable quests for each new WoW Forever dungeon.
- **\`[TODO]\` Full set piece drop tracker:** which bosses drop each piece of the new dungeon sets.
- **\`[TODO]\` Party prep checklist:** consumables, key/attunement notes, and travel tips (including calling a mage with \`/wooty\`).

## Why written guides pair with every long video

Each long video on \`wootywoot.com\` can link straight to a written guide like this one so players can skim boss drops and checklists on a second monitor while playing WoW Forever.`,
      });
    }

    const existingPortalsGuide = await ctx.db
      .query("guides")
      .withIndex("by_slug", (q) =>
        q.eq("slug", "selling-portals-with-wooty-portals"),
      )
      .unique();

    if (!existingPortalsGuide) {
      await ctx.db.insert("guides", {
        slug: "selling-portals-with-wooty-portals",
        title: "DRAFT: Selling Portals in WoW Forever with Wooty Portals",
        game: "wow-forever",
        summary:
          "Draft placeholder guide walking through Portal shop mode, On call Liminal Passage pickups, bag food/water orders, and avoiding wrong-city invites.",
        topic: "Add-ons",
        draft: true,
        updatedAt: "2026-12-13",
        author: "Andrew (Draft)",
        readingTime: "Draft · 3 min",
        videoId: undefined,
        relatedAddonSlugs: ["wooty-portals"],
        todos: [
          "TODO: Pair with a dedicated Wooty Portals walkthrough video once recorded.",
          "TODO: Add in-game screenshots of Settings > Targeting and the On call bar.",
          "TODO: Expand mage tip/pricing notes and real WoW Forever portal stand spots with Andrew's input.",
        ],
        bodyMarkdown: `> **DRAFT PLACEHOLDER:** This guide is a starter draft for \`wootywoot.com\`. Verified add-on behavior comes from Wooty Portals release notes; sections marked \`[TODO]\` will be filled in before launch.

## Choosing your mode: Portal shop vs. On call

Wooty Portals gives mages two separate ways to earn tips, and they are mutually exclusive:

- **Open shop** is for sitting in a capital city (such as Orgrimmar or Stormwind). Buyers come to you, Wooty parses chat for local requests, invites matching buyers, and lets you cast and yell from a single click on the bar.
- **On call** is for mages carrying **Scrolls of Liminal Passage** who want to pick up resting players at remote inns. Turning on **On call** lists your town and destinations in non-mages' **Find a mage** window (\`/wooty\`).

## Setting up Targeting so you stop inviting the wrong city

Wooty Portals parses both **origin** ("from/in/at X") and **destination** ("to X" / "X port") instead of using blind keyword lists. In **Settings › Targeting**:

1. Tick the channels you want Wooty to watch and the portals you know.
2. Enable skip rules for players in another city, requests to the city you are already standing in, and other mages' adverts.
3. Add custom city aliases or ignored words (ignored words also block unwanted food and water invites).
4. Use \`/wp test <sample chat line>\` to verify how Wooty classifies any message before opening shop.

## Advertising food, water, and your exact spot

- Run \`/wp spot on top of the bank\` (or set it in **Settings › Messages**) so \`%location%\` automatically tells customers where to find you.
- Open **Settings › Food & Water** to tick any edible food or drink currently in your bags — Wooty reads your bags directly rather than guessing spell ranks.
- Click the **AD** button on the bar to post your customizable advert to your ticked channels (click-only, 30-second cooldown).`,
      });
    }

    const existingVideoNote = await ctx.db
      .query("videoNotes")
      .withIndex("by_videoId", (q) => q.eq("videoId", "ibn3bfULyn4"))
      .unique();

    if (!existingVideoNote) {
      await ctx.db.insert("videoNotes", {
        videoId: "ibn3bfULyn4",
        game: "wow-forever",
        summary:
          "Draft placeholder note pairing this video with the WoW Forever Dungeons Overview draft guide. Replace with a 150–300 word written summary from the video script.",
        guideSlug: "wow-forever-dungeons-overview",
        addonSlug: undefined,
        draft: true,
        bodyMarkdown:
          "Per-video notes attach a written summary, game override, and paired guide to any YouTube upload directly from the admin panel.",
      });
    }

    const defaultResources = [
      {
        slug: "wooty-portals-curseforge",
        kind: "link" as const,
        title: "Wooty Portals on CurseForge",
        description:
          "Official CurseForge project (#1830078) for installing and updating Wooty Portals on WoW Forever 1.60.1.",
        href: "https://www.curseforge.com/wow/addons/wooty-portals",
        tag: "CurseForge",
        game: "wow-forever",
        order: 1,
      },
      {
        slug: "wooty-portals-github",
        kind: "link" as const,
        title: "Wooty Portals Public Source (MIT)",
        description:
          "Public GitHub repository for reading the released Lua source and opening contributor pull requests.",
        href: "https://github.com/itsandyd/wooty-portals",
        tag: "GitHub",
        game: "wow-forever",
        order: 2,
      },
      {
        slug: "wooty-youtube",
        kind: "link" as const,
        title: "Wooty on YouTube",
        description:
          "Full video guides, breakdowns, tips, and Shorts for the games we play.",
        href: "https://www.youtube.com/channel/UChDpX4gfvDFT9qeEeaC6VMg",
        tag: "YouTube",
        game: "all",
        order: 3,
      },
      {
        slug: "wooty-discord",
        kind: "link" as const,
        title: "Wooty Discord Server",
        description:
          "Hang out with the Wooty community, report add-on bugs, and follow upcoming releases.",
        href: "https://discord.gg/kUDCVyyY2u",
        tag: "Discord",
        game: "all",
        order: 4,
      },
      {
        slug: "interactive-wow-forever-maps",
        kind: "tool" as const,
        title: "Interactive WoW Forever Maps",
        status: "Planned (Phase 2)",
        description:
          "Interactive browser map for quick dungeon entrances, flight paths, and inn pickups.",
        icon: "map" as const,
        game: "wow-forever",
        order: 1,
      },
      {
        slug: "portal-liminal-reference",
        kind: "tool" as const,
        title: "Mage Portal & Liminal Passage Reference",
        status: "Planned (Phase 2)",
        description:
          "Quick-reference portal city list, supported Liminal Passage inns, and Wooty Portals placeholder reference (%destination%, %location%, %subzone%).",
        icon: "compass" as const,
        game: "wow-forever",
        order: 2,
      },
      {
        slug: "dungeon-loot-set-tracker",
        kind: "tool" as const,
        title: "Dungeon Loot & Set Tracker",
        status: "Planned (Phase 2)",
        description:
          "Filterable drop table paired with our dungeon videos once verified drop data is added.",
        icon: "scroll" as const,
        game: "wow-forever",
        order: 3,
      },
    ];

    for (const item of defaultResources) {
      const existing = await ctx.db
        .query("resources")
        .withIndex("by_slug", (q) => q.eq("slug", item.slug))
        .unique();
      if (!existing) {
        await ctx.db.insert("resources", item);
      }
    }

    return { seeded: true };
  },
});
