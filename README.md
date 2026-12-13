# wootywoot.com

Home of the **Wooty** add-on suite, **Guides for Gamers** YouTube videos, written MDX guides, and the Wooty community for the games we play.

## Stack

- **Next.js** (App Router) + **TypeScript** + **Tailwind CSS** + **MDX** (`next-mdx-remote`, `gray-matter`, `remark-gfm`)
- Package manager & runtime: **bun**
- No database, no CMS, no Convex, no Clerk
- Brand, channel, and game settings (`games` & `currentGame`) live in `site.config.ts`

## Routes

- `/` — Home (hero, spotlight add-ons, latest videos, guides, Discord CTA)
- `/addons` and `/addons/[slug]` — Official & community Wooty add-ons from `content/addons/*.mdx`
- `/videos` and `/videos/[slug]` — Guides for Gamers YouTube RSS feed (no key; latest 15 uploads) with an inactive-by-default YouTube Data API v3 stub (`src/lib/youtube-api.ts`)
- `/guides` and `/guides/[slug]` — Written MDX guides from `content/guides/*.mdx`
- `/resources` — Verified links & planned Phase 2 web tools
- `/community` and `/community/build` — Wooty Discord, add-on submission flow, logo kit & dev guide
- `/about` — Andrew (troll mage), "Wooty woot!", channel & contributors
- `/sitemap.xml`, `/robots.txt`, `/rss.xml`

## Commands

```bash
bun install
bun run typecheck
bun run lint
bun test
bun run build
```

## Optional Environment Variables

Copy `.env.example` if needed later:

- `YOUTUBE_API_KEY` — Off by default; enables the YouTube Data API v3 stub once configured.
- `CURSEFORGE_API_KEY` — Optional Phase 2 key for live download counts.
- `GITHUB_TOKEN` — Optional token for higher GitHub Releases API rate limits.
