# wootywoot.com

Home of **Wooty** — YouTube videos, written guides, open-source add-ons, and a gaming community for the games we play.

## Stack

- **Next.js** (App Router) + **TypeScript** + **Tailwind CSS** + **MDX** (`next-mdx-remote`, `gray-matter`, `remark-gfm`)
- **Convex** — live database for games (`currentGame`), add-ons, guides, resources, video notes, user profiles, bookmarks, comments, and community submissions
- **Clerk** — public user accounts and role-gated `/admin` management
- Package manager & runtime: **bun**

## Routes

- `/` — Home (Wooty hero, live Now Playing snapshot, latest videos, guides, community hub, add-ons & projects)
- `/videos` and `/videos/[slug]` — YouTube RSS feed (no key; latest 15 uploads) with bookmarks, comments, and an inactive-by-default YouTube Data API v3 stub (`src/lib/youtube-api.ts`)
- `/guides` and `/guides/[slug]` — Written guides backed by Convex (with MDX fallback), bookmarks, and comments
- `/addons` and `/addons/[slug]` — Official & community Wooty add-ons backed by Convex (with MDX fallback), CurseForge links, GitHub Releases changelog, bookmarks, and comments
- `/resources` — Curated links & upcoming web tools backed by Convex
- `/community` and `/community/build` — Wooty Discord, live member submission form, logo kit & dev guide
- `/account` — Public member profile, saved bookmarks, and community submissions
- `/admin` — Admin dashboard for switching `currentGame`, managing games/add-ons/guides/resources, and moderating submissions
- `/about`, `/sign-in`, `/sign-up`, `/sitemap.xml`, `/robots.txt`, `/rss.xml`

## Commands

```bash
bun install
bun run typecheck
bun run lint
bun test
bun run build
```

## Environment Variables

Copy `.env.example` and configure Convex + Clerk:

- `NEXT_PUBLIC_CONVEX_URL` / `NEXT_PUBLIC_CONVEX_SITE_URL` — Convex deployment URLs (`bunx convex dev`)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` — Clerk keys (`bunx clerk env pull`)
- Convex env vars (`bunx convex env set ...`): `CLERK_JWT_ISSUER_DOMAIN`, `ADMIN_EMAILS`
- Optional: `YOUTUBE_API_KEY`, `CURSEFORGE_API_KEY`, `GITHUB_TOKEN`
