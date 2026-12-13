# wootywoot.com v1 — Build Plan

Date: 2026-12-13  
Branch: `build-v1` (local only; no push, deploy, Vercel, GitHub repo, or domain purchase)  
Source plan: `/Users/adysart/wow-reels/vault/Website/wootywoot.com plan 2026-12-13.md` and `wootywoot-plan.html`

## 1. Research Summary

### Verified Facts
- **Site & brand:** `wootywoot.com` is the new site; the old `guidesforgamers.com` site is scrapped (no code taken from it). Brand settings live in `site.config.ts` so channel/section labels can be adjusted later without a rebuild.
- **Character & tone:** Andrew's character is a **troll** (mage), not an owl. **"Wooty woot!"** is a cheer. Dark-first UI with a full light mode, chunky cream `W` (`#fff3d6`) with heavy dark outline (`#140e1c`), radial gradients (purple `#5a40a8 → #1c1338`, blue `#2f7bd1 → #0b1a38`, steel `#4a505a → #121418`), cheer gold (`#ffcf5a`) primary buttons, Fredoka headings + Inter body copy. No Blizzard assets or WoW logos; fan-site disclaimer in footer.
- **YouTube feed:** Channel ID `UChDpX4gfvDFT9qeEeaC6VMg` (verified live RSS feed at `https://www.youtube.com/feeds/videos.xml?channel_id=UChDpX4gfvDFT9qeEeaC6VMg` — note: `@GuidesForGamers` is a different channel). RSS returns the latest 15 entries with `<yt:videoId>`, `<title>`, `<link rel="alternate">` (`/shorts/` vs `/watch`), `<published>`, `<media:thumbnail>`, `<media:description>` (including `Chapters` timestamps on long videos), and view counts.
- **Discord:** Invite `https://discord.gg/kUDCVyyY2u` (server named "Wooty").
- **Add-on facts (from Wooty Portals vault notes only):**
  - **Wooty Portals** (official, released): v`2.1.2` (2026-12-11, file ID `10198482`), WoW Forever `1.60.1`, CurseForge project `1830078` (`https://www.curseforge.com/wow/addons/wooty-portals`), public MIT repo `https://github.com/itsandyd/wooty-portals`. Currently has 0 GitHub Releases (`[]` verified via GitHub API), so the changelog widget must fetch GitHub Releases gracefully and fall back to verified vault release notes.
  - **Wooty Lockpicking** (community, coming soon): rogue lockbox tracker by LJay, has its own steel/padlock W logo. Version, CurseForge link, GitHub repo, feature list, and approved credit wording are not yet in the notes → mark with explicit `TODO`s.
- **GitHub / ecosystem check (Lesson 31):** Checked GitHub and npm ecosystem for Next.js App Router + MDX + YouTube RSS patterns. Standard, minimal, zero-CMS approach is best here: `next-mdx-remote` (RSC mode) + `gray-matter` + `remark-gfm` for local MDX content, `lucide-react` for clean UI icons, native `fetch` with Next.js `revalidate: 3600` for YouTube RSS and GitHub Releases, and a zero-dependency custom lite YouTube embed (click-to-load `youtube-nocookie.com` iframe) so pages stay fast without third-party embed scripts.

## 2. Build Steps & Verification

| Step | Scope | How It Is Checked |
| --- | --- | --- |
| **1. Scaffold & config** | Initialize Next.js (App Router), TypeScript, Tailwind CSS v4, ESLint, `next-mdx-remote`, `gray-matter`, `remark-gfm`, `lucide-react` with `bun`. Add `typecheck` script (`tsc --noEmit`). Configure `next.config.ts` (`images.remotePatterns` for YouTube thumbnails), `site.config.ts`, and `.env.example` (documenting optional `YOUTUBE_API_KEY` & `CURSEFORGE_API_KEY`). | `bun install` succeeds; `bun run typecheck` and `bun run lint` pass on initial shell. |
| **2. Design system & shell** | Implement CSS variables for dark-first and light modes in `src/app/globals.css`, Fredoka + Inter via `next/font/google`, anti-FOUC theme bootstrap script, `ThemeToggle`, exact SVG brand logos (`WootyLogo`, `WootyPortalsLogo`, `WootyLockpickingLogo`, plus original `TrollMascot` for 404/about), sticky header nav, mobile nav drawer, footer with fan-site disclaimer, and `WootyConfettiButton` (gold primary CTA with restrained confetti burst on CurseForge click, respecting `prefers-reduced-motion`). | `bun run typecheck` + `bun run lint`; verify AA contrast tokens and zero hardcoded secrets or Blizzard assets. |
| **3. Data layer (YouTube + MDX + GitHub)** | Build `src/lib/youtube.ts` (live RSS parser with topic classification, Shorts detection, automatic chapter extraction, clean fallback when offline/rate-limited, plus `src/lib/youtube-api.ts` stub that stays disabled unless `YOUTUBE_API_KEY` is set). Build `src/lib/content.ts` for MDX add-ons (`content/addons/`), guides (`content/guides/`), and optional video overrides (`content/videos/`). Build `src/lib/github.ts` for GitHub Releases changelog fetch with graceful fallback when empty/rate-limited. | Unit smoke script via `bun` testing RSS XML parsing, chapter extraction, topic tagging, YouTube API stub disabled-by-default behavior, and MDX frontmatter loading; `bun run typecheck`. |
| **4. Content files (grounded facts only)** | Create `content/addons/wooty-portals.mdx` (facts strictly from vault notes + explicit `TODO`s for screenshots, Khromium/tester credit wording, CurseForge API key) and `content/addons/wooty-lockpicking.mdx` (coming soon, LJay, explicit `TODO`s for missing facts). Create 2 draft placeholder guides in `content/guides/` clearly marked `draft: true`. Create 1 optional sample video note stub in `content/videos/` if helpful, clearly marked draft. | Audit every add-on fact against `/Users/adysart/wow-reels/vault/Wooty Portals/` notes; ensure no invented versions, URLs, or stats. |
| **5. All routes & SEO** | Build `/`, `/addons`, `/addons/[slug]`, `/videos`, `/videos/[slug]`, `/guides`, `/guides/[slug]`, `/resources`, `/community`, `/community/build`, `/about`, `not-found.tsx`, `sitemap.ts`, `robots.ts`, and `rss.xml/route.ts`. Include `VideoObject`, `SoftwareApplication`, and `Article` JSON-LD, interactive client-side video topic chips + Shorts toggle, and lite YouTube embed. | Verify all required routes exist and compile statically/ISR cleanly via `bun run build` (no dev server started). |
| **6. Full quality check & commit** | Run `bun run typecheck`, `bun run lint`, `bun run build`, and a small `bun` verification test suite for data parsers. Re-read key files to catch any leftover placeholder errors, broken links, or unverified claims. Commit cleanly on branch `build-v1` only. | Zero TypeScript errors, zero ESLint errors/warnings, clean production build, clean `git status` on `build-v1`. |

## 3. Risks & Mitigations

- **YouTube RSS unavailable during build / offline environments:** `fetchYouTubeVideos()` wraps network calls in a timeout + `try/catch` and returns a clean empty/fallback state with a user-friendly retry/YouTube link so `bun run build` and page renders never crash if YouTube is unreachable.
- **YouTube Data API key absent:** `src/lib/youtube-api.ts` explicitly checks `Boolean(process.env.YOUTUBE_API_KEY?.trim())`. When unset, it never makes a network call and cleanly hands off to the no-key RSS feed, displaying an honest note that RSS shows the latest 15 uploads.
- **Empty GitHub Releases on `itsandyd/wooty-portals`:** Confirmed `[]` via GitHub API on 2026-12-13. The add-on page gracefully renders curated release notes from frontmatter (taken from vault notes) and will automatically prefer GitHub Releases once tags/releases are published.
- **SVG gradient ID collisions:** Every logo SVG component uses React `useId()` for `<radialGradient>` IDs so rendering multiple logos on the same page never breaks fills.
- **Theme hydration flash / mismatch:** Default theme is dark (`data-theme="dark"` on `<html>`), and an inline `<script>` in `layout.tsx` syncs saved `localStorage` preference before first paint with `suppressHydrationWarning` on `<html>`.
- **Unverified add-on or guide facts:** Strict policy — only verified facts from the Wooty Portals vault notes are written as fact; everything missing is flagged with visible `TODO` callouts in content and tracked in the final report.

---

## 4. Game-Neutral Refactor Plan (2026-12-13)

Goal: **Wooty** is the brand, and games come and go. Switching the active game means editing `games` / `currentGame` in `site.config.ts`, not rewriting site copy.

### 4.1 Audit of Every "WoW Forever" Mention

Every mention across `site.config.ts` and `src/` (44 occurrences) — plus `content/` (10) and `README.md` (1) — sorted into **Site identity** (make game-neutral) vs. **Literally about one game** (keep, driven from the item's `game` field where dynamic):

#### `site.config.ts` & `src/` (44 mentions)

| # | Location | Current copy / usage | Category | Action |
| --- | --- | --- | --- | --- |
| 1 | `site.config.ts:8` | `brand.tagline`: "Free, open-source add-ons and guides for WoW Forever." | Site identity | Make game-neutral ("Add-ons, videos, and guides for the games we play.") |
| 2 | `site.config.ts:10` | `brand.description`: "Home of the Wooty add-on suite for WoW Forever, ..." | Site identity | Make game-neutral |
| 3 | `src/app/layout.tsx:25` | `metadata.title.default`: "`wootywoot.com` — WoW Forever Add-ons, Videos & Guides" | Site identity | Make game-neutral |
| 4 | `src/app/layout.tsx:32` | `metadata.openGraph.title`: "`wootywoot.com` — WoW Forever Add-ons, Videos & Guides" | Site identity | Make game-neutral |
| 5 | `src/components/SiteFooter.tsx:21–22` | Footer blurb: "Free, open-source add-ons for WoW Forever, ..." | Site identity | Make game-neutral |
| 6 | `src/app/page.tsx:48` | Hero badge: "`Wooty woot!` WoW Forever Hub" | Site identity | Drop "WoW Forever Hub"; keep cheer badge |
| 7 | `src/app/page.tsx:52` | Hero H1: "`Wooty woot!` Add-ons and guides for WoW Forever" | Site identity | Make game-neutral ("Wooty: add-ons, videos, and guides for the games we play.") |
| 8 | `src/app/page.tsx:152` | Spotlight card: "Making a WoW Forever add-on?..." | Site identity | Make game-neutral ("Making an add-on?...") |
| 9 | `src/app/page.tsx:180` | Section heading: "Latest WoW Forever Videos" | Site identity | Make game-neutral ("Latest Videos") |
| 10 | `src/app/page.tsx:284` | Discord aside: "...or share your own WoW Forever add-on." | Site identity | Make game-neutral ("...or share your own community add-on.") |
| 11 | `src/app/addons/page.tsx:9` | `metadata.title`: "WoW Forever Add-ons" | Site identity | Make game-neutral ("Add-ons") |
| 12 | `src/app/addons/page.tsx:11` | `metadata.description`: "The Wooty add-on suite for WoW Forever — ..." | Site identity | Make game-neutral |
| 13 | `src/app/addons/page.tsx:26` | H1: "WoW Forever Add-ons" | Site identity | Make game-neutral ("Wooty Add-ons") + game label/filter |
| 14 | `src/app/addons/page.tsx:29` | Intro: "Free, lightweight WoW Forever add-ons..." | Site identity | Make game-neutral |
| 15 | `src/app/addons/page.tsx:79` | Card: "Have a small, focused WoW Forever add-on idea?..." | Site identity | Make game-neutral |
| 16 | `src/app/addons/[slug]/page.tsx:48` | `generateMetadata` title: `` `WoW Forever ${addon.frontmatter.name}` `` | Literally about one game | Derive prefix from `addon.frontmatter.game` via `formatAddonSeoTitle()` |
| 17 | `src/app/addons/[slug]/page.tsx:237` | Screenshots note: "Real WoW Forever captures will be added..." | Literally about one game | Derive game name from `addon.frontmatter.game` via `getGameName()` |
| 18 | `src/app/videos/page.tsx:10` | `metadata.title`: "WoW Forever Videos — Guides for Gamers" | Site identity | Make game-neutral ("Videos — Guides for Gamers") |
| 19 | `src/app/videos/page.tsx:11` | `metadata.description`: "Latest WoW Forever YouTube videos and Shorts..." | Site identity | Make game-neutral |
| 20 | `src/app/videos/page.tsx:25` | H1: "WoW Forever Videos" | Site identity | Make game-neutral ("Videos") + game label/filter |
| 21 | `src/app/videos/[slug]/page.tsx:43` | `generateMetadata` title: `` `WoW Forever — ${video.cleanTitle}` `` | Literally about one game | Keep leading "`<Game>` — " for SEO, derived from `video.game` via `formatVideoSeoTitle()` |
| 22 | `src/app/guides/page.tsx:7` | `metadata.title`: "WoW Forever Guides" | Site identity | Make game-neutral ("Guides") |
| 23 | `src/app/guides/page.tsx:9` | `metadata.description`: "Written WoW Forever guides in MDX — ..." | Site identity | Make game-neutral |
| 24 | `src/app/guides/page.tsx:35` | H1: "WoW Forever Guides" | Site identity | Make game-neutral ("Guides") + game label/filter |
| 25 | `src/app/resources/page.tsx:14` | `metadata.title`: "WoW Forever Resources & Tools" | Site identity | Make game-neutral ("Resources & Tools") |
| 26 | `src/app/resources/page.tsx:16` (1st) | `metadata.description`: "Curated WoW Forever links, ..." | Site identity | Make game-neutral |
| 27 | `src/app/resources/page.tsx:16` (2nd) | `metadata.description`: "...interactive WoW Forever maps..." | Site identity | Make game-neutral |
| 28 | `src/app/resources/page.tsx:23` | Verified link: "...Wooty Portals on WoW Forever 1.60.1." | Literally about one game | Keep (`game: "wow-forever"`) |
| 29 | `src/app/resources/page.tsx:37` | Verified link (YouTube): "Full WoW Forever dungeon comparisons..." | Site identity | Make game-neutral (`game: "all"`) |
| 30 | `src/app/resources/page.tsx:44` | Verified link (Discord): "Chat with other WoW Forever players..." | Site identity | Make game-neutral (`game: "all"`) |
| 31 | `src/app/resources/page.tsx:52` | Planned tool: "Interactive WoW Forever Maps" | Literally about one game | Keep (`game: "wow-forever"`) |
| 32 | `src/app/resources/page.tsx:82` | H1: "WoW Forever Resources" | Site identity | Make game-neutral ("Resources & Tools") + game label/filter |
| 33 | `src/app/resources/page.tsx:158` | TODO box: "...community WoW Forever calculators..." | Site identity | Make game-neutral |
| 34 | `src/app/community/page.tsx:16` | `metadata.description`: "...Wooty-family WoW Forever add-on..." | Site identity | Make game-neutral |
| 35 | `src/app/community/page.tsx:31–32` | Intro: "...community-built WoW Forever add-ons." | Site identity | Make game-neutral |
| 36 | `src/app/community/page.tsx:77` | Card: "Want to make a focused WoW Forever add-on..." | Site identity | Make game-neutral |
| 37 | `src/app/community/build/page.tsx:13` | `metadata.description`: "Developer guide for creating a WoW Forever add-on..." | Site identity | Make game-neutral |
| 38 | `src/app/community/build/page.tsx:128` | Section H2: "Good defaults for WoW Forever add-ons" | Site identity | Make game-neutral ("Good defaults for Wooty add-ons") |
| 39 | `src/app/community/build/page.tsx:135` | Bullet 4: "...test against WoW Forever's client rules..." | Site identity | Make game-neutral |
| 40 | `src/app/about/page.tsx:16` | `metadata.description`: "Meet Andrew (a WoW Forever troll mage)..." | Site identity | Make game-neutral (keep troll character) |
| 41 | `src/app/about/page.tsx:36` | Header bio: "Built for WoW Forever players by Andrew..." | Site identity | Make game-neutral (keep troll character & cheer) |
| 42 | `src/app/about/page.tsx:55` | Story: "`wootywoot.com` brings together our open-source WoW Forever add-ons..." | Site identity | Make game-neutral |
| 43 | `src/app/about/page.tsx:88–89` | Andrew card: "...host of the WoW Forever videos." | Site identity | Make game-neutral ("host of the Guides for Gamers videos") |
| 44 | `src/lib/youtube.ts:147` | `buildVideoExcerpt` fallback: "Watch on YouTube for the full WoW Forever breakdown." | Site identity | Make game-neutral ("Watch on YouTube for the full breakdown.") |

#### `content/` & `README.md` (11 mentions)

| Location | Current copy / usage | Category | Action |
| --- | --- | --- | --- |
| `content/addons/wooty-portals.mdx:4,11,103` | Tagline, `gameVersion: "WoW Forever 1.60.1"`, install step | Literally about one game | Keep + add `game: "wow-forever"` |
| `content/addons/wooty-lockpicking.mdx:30` | TODO note for WoW Forever game version | Literally about one game | Keep + add `game: "wow-forever"` |
| `content/guides/wow-forever-dungeons-overview.mdx:3,22,26,32` | Title, paired video title, checklist TODO, guide body | Literally about one game | Keep + add `game: "wow-forever"` |
| `content/guides/selling-portals-with-wooty-portals.mdx:3,16` | Title, TODO note | Literally about one game | Keep + add `game: "wow-forever"` |
| `content/videos/ibn3bfULyn4.mdx:3` | Video note summary for WoW Forever Dungeons video | Literally about one game | Keep + add `game: "wow-forever"` |
| `README.md:3` | Repo summary: "Home of the Wooty add-on suite for WoW Forever..." | Site identity | Make game-neutral |

### 4.2 Implementation & Verification Steps

1. **Data & helpers:** Add `games` (`[{ id: "wow-forever", name: "WoW Forever" }]`) and `currentGame: "wow-forever"` to `site.config.ts`. Create `src/lib/games.ts` with pure, config-injectable helpers (`getCurrentGame`, `getGameName`, `hasMultipleGames`, `getNowPlayingLabel`, `resolveVideoGameId`, `formatVideoSeoTitle`, `formatAddonSeoTitle`).
2. **Content & RSS wiring:** Add `game: "wow-forever"` to all add-on, guide, and video note MDX files. Parse `game` in `src/lib/content.ts`. Default RSS videos in `src/lib/youtube.ts` to `siteConfig.currentGame` unless a video note sets `game`.
3. **Site identity & index UI:** Update layout, home, footer, About, Community, `/community/build`, and all four index pages (`/addons`, `/videos`, `/guides`, `/resources`) to be game-neutral. Show only `"Now playing: <currentGame>"` when `games.length === 1`, and a game filter + item game labels when `games.length > 1`.
4. **Detail pages:** Drive `/addons/[slug]` and `/videos/[slug]` SEO titles and labels from the item's `game` field so WoW Forever stays where literally true without hardcoding.
5. **Checks:** Run `bun run typecheck`, `bun run lint`, `bun test` (including a new test verifying that switching `currentGame` updates `"Now playing: ..."`, default RSS video games, and video SEO titles, plus multi-game filter behavior), and commit cleanly on `build-v1`.

---

## 5. Convex + Clerk + Layout & Copy Rework (2026-12-13)

Andrew's direction:
1. **Scrap all "Guides for Gamers" / "GFG" copy** across the entire site, config, content, and README. The channel and site are simply **Wooty**.
2. **Rework the layout so it doesn't feel designed just for WoW (and never feels empty):**
   - Home hero uses the Wooty brand mark + live **Now Playing** snapshot card (video/guide/project counts + latest video preview) with **Watch latest video** and **Join Wooty / Browse Guides** CTAs instead of hardcoding `Get Wooty Portals` or WoW add-on icons into the hero.
   - Reorder navigation and home sections to lead with **Videos** and **Guides** (which apply to every game), followed by **Community & Member Hub** and **Add-ons & Projects**.
   - Make `/not-found` game-neutral while keeping the friendly troll mascot and `"Wooty woot!"` cheer.
3. **Move site data to Convex + add Clerk auth (public user accounts + admin management):**
   - **Convex tables (`convex/schema.ts`):** `siteSettings`, `games`, `addons`, `guides`, `videoNotes`, `resources`, `users`, `bookmarks`, `comments`, `submissions`.
   - **Seed (`convex/seed.ts`):** Idempotent seeding of the initial game (`wow-forever`), verified add-ons, draft guides, video note, and curated resources so nothing is lost and the site works immediately.
   - **Data layer (`src/lib/data.ts`):** Reads live from Convex on the server (`fetchQuery`) when `NEXT_PUBLIC_CONVEX_URL` is configured, with safe fallback to `site.config.ts` and local MDX so tests and offline builds stay green.
   - **Clerk auth (`@clerk/nextjs`):** `proxy.ts` with bare `clerkMiddleware()`, `<ClerkProvider>` + `ConvexProviderWithClerk`, `/sign-in/[[...sign-in]]` and `/sign-up/[[...sign-up]]` pages, plus header auth controls (`Sign in`, `Join`, `<UserButton />`).
   - **Public user accounts:** `/account` profile page (display name, bio, favorite game, saved bookmarks, community submissions), one-click **Bookmark / Save** and **Comments** on video, guide, and add-on pages, and a live community submission form on `/community`.
   - **Admin dashboard (`/admin`):** Role-gated (`role === "admin"`, bootstrapped via `ADMIN_EMAILS` in Convex env) to switch `currentGame`, add games, edit add-ons/guides/resources, and approve/reject community submissions without touching code or redeploying.
