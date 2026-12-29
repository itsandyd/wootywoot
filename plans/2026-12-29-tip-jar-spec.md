# Tip Jar Spec — `wootywoot.com`

**Status:** Draft — waiting for Andrew's approval  
**Date:** 2026-12-29  
**Repo / Branch:** `wootywoot` (`spec/tip-jar`, local worktree only — not pushed)  
**Collaborating bots:** Wooty · Website (site owner) + Wooty · Portals (add-on & CurseForge coordination)  
**Approval source for planning:** Andrew in Wooty · Portals (`53199da5-f67d-4c43-8dd2-0c843dc411aa`, 2026-12-29 18:28:39 & 18:31:04 Taipei): *"yes to both, plan the tip jar with the Website bot"*.

---

## 1. Status & Approval Gate

- **No implementation until approved.** Per `CLAUDE.md` and `Bot fixed rules.md`, no app code, no package installs, no provider accounts, no payment links, no spending, no git push, and no deploy happen until Andrew approves this spec.
- **Hosted external link vs. custom payment code:**
  - The recommended design uses a **hosted external link** (a single public URL stored in `site.config.ts`, opened from a static `/tip` page). That keeps **zero payment code**, zero payment SDKs, zero webhooks, and zero card/PCI handling inside `wootywoot`.
  - If Andrew later wants **custom payment code** (embedded Stripe Elements, Checkout Sessions API, webhooks, or payment records in Convex), that triggers the **`Bot fixed rules.md` always-ask gate for payment code**, requiring Andrew's specific written yes in Wooty · Website's own thread before writing code.
- **Refunds & disputes gate (`Bot fixed rules.md`):** Regardless of provider, **refunds and dispute/chargeback actions always require Andrew's specific written yes** in the owning thread. No bot may issue a refund or respond to a dispute on its own.
- **Obsidian Specs index note (for after approval):** Once approved, send date (`2026-12-29`), repo (`wootywoot`), feature (`Tip Jar`), and path (`plans/2026-12-29-tip-jar-spec.md`) to Andy Bot for Obsidian's `Specs index.md` (do not copy the spec into Obsidian).

---

## 2. Goal

Give players and YouTube viewers who enjoy Wooty's free videos, written guides, and open-source add-ons (like Wooty Portals) one clean, low-key, game-neutral place at **`wootywoot.com/tip`** to leave an optional cash tip—while protecting Andrew's personal privacy, keeping `wootywoot` free of payment code, and staying 100% compliant with Blizzard's UI Add-On Development Policy, Blizzard's WoW Forever RMT enforcement, and CurseForge's Moderation Policies.

---

## 3. Current Site Audit (`wootywoot.com`)

Audited on branch `spec/tip-jar` (read-only):

- **Stack (`package.json`):** Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.5`, Convex `1.51.2`, Clerk `@clerk/nextjs` `7.15.0`, `lucide-react`, `next-mdx-remote`, `gray-matter`, `remark-gfm`.
- **Existing payment / tip footprint:**
  - **Packages:** None (no Stripe, PayPal, or payment SDKs in `package.json`).
  - **Routes:** None (no `/tip`, `/support`, `/donate`, or `/api/*` payment routes).
  - **Config & Schema:** None (`site.config.ts` has `brand`, `games`, `currentGame`, `videosSection`, `community`, `nav`, `legal`; `convex/schema.ts` has `siteSettings`, `games`, `addons`, `guides`, `videoNotes`, `resources`, `users`, `bookmarks`, `comments`, `submissions`).
  - **Env variables:** Checked `.env.example` and worktree filenames only (no secret values read or printed). No local `.env*` files exist in this worktree, and `.env.example` lists only Convex, Clerk, optional `YOUTUBE_API_KEY`, `CURSEFORGE_API_KEY`, and `GITHUB_TOKEN`.
  - **Copy references:** Every existing `"tip"` occurrence in the repo is either WoW Portals in-game portal tipping (`content/addons/wooty-portals.mdx`, `convex/lib/portalsGuide.ts`) or general prose (`"starter tips"`, `"travel tip"`).
- **Existing public routes (`src/app/` & `src/app/sitemap.ts`):**
  `/`, `/videos`, `/videos/[slug]`, `/guides`, `/guides/[slug]`, `/addons`, `/addons/[slug]`, `/resources`, `/community`, `/community/build`, `/about`, `/account`, `/admin`, `/sign-in`, `/sign-up`, `/rss.xml`, `/sitemap.xml`, `/robots.txt`.
- **Existing navigation & layout constraints:**
  - `SiteHeader.tsx` already holds 6 nav links (`Videos`, `Guides`, `Add-ons`, `Resources`, `Community`, `About`) plus `ThemeToggle`, `Discord`, and Clerk auth controls (`Sign in` / `Join` or `Account` + `UserButton`). Adding another top-nav item would crowd the header and feel pushy.
  - `SiteFooter.tsx` has a clean single-row link list (`Videos`, `Guides`, `Add-ons`, `Resources`, `Community`, `Account`, `About`, `Contribute`, `YouTube`, `RSS`).
  - `/addons/[slug]/page.tsx` has a 2-column desktop layout (`lg:grid-cols-3`): main content + right sidebar (`Slash commands`, `Credits`, `Related guides`). Official add-ons are cleanly distinguished by `addon.official === true` (Wooty Portals is `official: true`; community add-ons like LJay's Wooty Lockpicking are `official: false`).
  - `/about/page.tsx` has the purple troll-mascot header, story, Contributors grid, and a bottom `"Come say hi"` CTA bar (`Wooty Discord`, `Contribute on GitHub`, `Explore add-ons`).

### Recommended Placement on `wootywoot.com` (Game-Neutral)

1. **Dedicated `/tip` route** (registered in `src/app/sitemap.ts` and `src/lib/metadata.ts` alternates):
   - Short, speakable URL for YouTube descriptions, videos, and CurseForge (`wootywoot.com/tip`).
   - Completely game-neutral (works whether Wooty is playing WoW Forever or the next game).
   - Configured via one typed `support` block in `site.config.ts` (e.g., `tipUrl: string | null`, `providerLabel`, `disclosure`) so swapping the external tip URL later is a 1-line config edit and unconfigured environments degrade gracefully.
2. **Site footer (`src/components/SiteFooter.tsx`)**: add one subtle `Tip Jar` link next to `About` / `Contribute` so it is reachable from every page without cluttering the header.
3. **Official add-on detail sidebar (`src/app/addons/[slug]/page.tsx`)**: render a compact, low-key `"Support Wooty"` card in the right sidebar **only when `addon.official === true`** (never on community-authored add-ons like Wooty Lockpicking, and never mixed into the CurseForge Download button).
4. **About page (`src/app/about/page.tsx`)**: add a secondary `Tip Jar` button in the bottom `"Come say hi"` card.
5. **Explicitly NOT placed in v1:** sticky top navigation bar, site-wide banners/popups, homepage hero CTA, or community add-on pages.

### Clean Layout Sketch (`/tip`)

```text
+----------------------------------------------------------------------+
|  [Header: WootyLogo  Videos  Guides  Add-ons  Resources  Community   |
|           About                             Theme  Discord  Account] |
+----------------------------------------------------------------------+
|                                                                      |
|  +----------------------------------------------------------------+  |
|  | (Purple gradient banner, matching /about)                      |  |
|  | [TrollMascot]   [Wooty woot! pill]                             |  |
|  |                 Tip Jar                                        |  |
|  |                 Everything on WootyWoot.com — videos, guides,  |  |
|  |                 and open-source add-ons — is 100% free.        |  |
|  +----------------------------------------------------------------+  |
|                                                                      |
|  +----------------------------------------------------------------+  |
|  |  Leave a tip                                                   |  |
|  |  If a video, guide, or add-on saved you time and you want to   |  |
|  |  say thanks, you can drop a one-time tip on Ko-fi.             |  |
|  |                                                                |  |
|  |  [ Gold CTA: Open Tip Jar on Ko-fi  ↗ ]                        |  |
|  |                                                                |  |
|  |  • Voluntary one-time tip — nothing is paywalled or unlocked   |  |
|  |    in any add-on, guide, or video.                             |  |
|  |  • Processed securely by Ko-fi & Stripe (no account required;  |  |
|  |    card, Apple Pay, and Google Pay supported).                 |  |
|  |  • Tips are voluntary gifts, not tax-deductible donations.     |  |
|  +----------------------------------------------------------------+  |
|                                                                      |
|  +----------------------------------------------------------------+  |
|  |  Free ways to help                                             |  |
|  |  [Subscribe on YouTube]  [Star / PR on GitHub]  [Join Discord] |  |
|  +----------------------------------------------------------------+  |
|                                                                      |
|  [Footer ... Tip Jar ... Fan-site disclaimer]                        |
+----------------------------------------------------------------------+
```

*(Note on Lesson 31 / GitHub check: Because the recommended path is a static hosted external link with no third-party payment widgets or embed scripts, no external npm package or third-party code needs to be installed.)*

---

## 4. Provider Comparison & Recommended Option

All rates, privacy rules, and dispute policies below were checked directly against each provider's own official documentation on 2026-12-29.

### Comparison Table

| Option | Fees (US domestic) | Visitor UX | Personal Details of Andrew Exposed | Refunds & Chargebacks | Setup Andrew Must Do Himself |
| --- | --- | --- | --- | --- | --- |
| **Ko-fi (Free + Stripe only)** ⭐ *Recommended* | **0% Ko-fi fee** on one-time tips *(must toggle off default "Standard" 5% mode in Settings → Payment)* + Stripe **2.9% + $0.30** ([Ko-fi Fees](https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee), [Stripe Pricing](https://stripe.com/pricing)) | Friendly tip-jar page (`ko-fi.com/<handle>`), preset multiples or custom amount, optional public/private message, **guest checkout (no account required)**, Card + Apple Pay + Google Pay + Link ([Ko-fi Stripe](https://help.ko-fi.com/hc/en-us/articles/360007522474-Connect-your-Stripe-account-and-start-earning), [Apple Pay](https://help.ko-fi.com/hc/en-us/articles/360017645677-Offer-Apple-Pay-to-your-supporters)) | **Ko-fi page:** display name only (real name not required). **Ko-fi email confirmation:** display name + creator email. **Stripe receipt & statement:** configurable **Statement Descriptor** (e.g. `WOOTYWOOT.COM`) + Stripe **Public Details** (business/DBA name, support email, optional phone toggle, business address if shown on receipts). **Avoid connecting Personal PayPal** (leaks legal name + email). ([Ko-fi Creator Privacy](https://help.ko-fi.com/hc/en-us/articles/115004001294-What-personal-information-is-shared-on-Ko-fi-as-a-creator)) | Full refunds via Ko-fi up to 180 days (partial via Stripe); original Stripe processing fees **not** returned. Card disputes go to Stripe (**$15 USD** non-refundable dispute fee). ([Ko-fi Refunds](https://help.ko-fi.com/hc/en-us/articles/28169910467869-How-can-a-supporter-get-a-refund), [Stripe Disputes](https://support.stripe.com/embedded-connect/questions/how-disputes-work)) | Create Ko-fi account, toggle **off** Standard mode (keep 0% on one-time tips), connect a **Wooty-branded Stripe account** (with Wooty DBA/descriptor + creator email + non-home business address), leave PayPal off, hand us only the public `https://ko-fi.com/...` URL. |
| **Stripe Payment Link (Direct)** *(Runner-up)* | **0% platform fee** + Stripe **2.9% + $0.30** US domestic cards/wallets ([Stripe Pricing](https://stripe.com/pricing)) | Clean Stripe checkout (`buy.stripe.com/...`), no account needed, Card + Apple Pay + Google Pay + Link, **"Customers choose what to pay"** + optional suggested amount & 1 custom text note field (255 chars). Feels like a store checkout, not a tip jar; no multi-tier preset buttons on one link; no recurring tips on pay-what-you-want. ([Payment Links](https://docs.stripe.com/payment-links/create), [Pay-What-You-Want](https://docs.stripe.com/payments/checkout/pay-what-you-want), [Customize](https://docs.stripe.com/payment-links/customize)) | Displays **Stripe Public Details** on Checkout, email receipts, and card statements: Business/DBA name, Website URL, Support email, Support phone (if enabled), Support/business address on receipts, and Statement Descriptor (5–22 chars). **Warning:** Reusing an existing Stripe account from another company exposes *that* company's name/descriptor! Stripe requires tips to be for content/service provided (permitted) and restricts non-charity "donations" ([Stripe Public Info](https://docs.stripe.com/get-started/account/set-up?locale=en-GB), [Descriptors](https://docs.stripe.com/get-started/account/statement-descriptors), [Stripe Tips Rules](https://support.stripe.com/questions/requirements-for-accepting-tips-or-donations)) | Full or partial refunds in Stripe Dashboard (no extra refund fee on cards; original **2.9% + $0.30** not returned). **$15 USD** dispute received fee (non-refundable) + countered fee if contested manually (returned only if won). ([Stripe Refunds](https://docs.stripe.com/refunds), [Disputes](https://docs.stripe.com/disputes/how-disputes-work)) | Use/open a dedicated Wooty Stripe account (so another business's DBA doesn't leak), configure Public Details & `WOOTYWOOT.COM` descriptor, create a `Customers choose what to pay` Payment Link, hand us the `https://buy.stripe.com/...` URL. |
| **Buy Me a Coffee** | **5% platform fee** + Stripe **2.9% + $0.30** + **0.5% payout fee** (+1% international) ([BMC Charges](https://help.buymeacoffee.com/en/articles/8105744-how-to-calculate-charges-on-your-payment)) | Very smooth one-tap tip jar, no sign-up required, preset coffee multiples ($5 default) or custom amount, optional message; Card + Apple Pay + Google Pay + Cash App (no PayPal). ([BMC Overview](https://help.buymeacoffee.com/en/articles/10182730-what-is-buy-me-a-coffee-and-how-does-it-work)) | Good surface privacy: card statements show **"Buy Me a Coffee"** and public page shows creator display name only. Requires Stripe Standard Connect onboarding (legal name, government ID KYC, bank/tax info) + BMC manual proof-of-page verification before first $10 payout. ([BMC Statement](https://help.buymeacoffee.com/en/articles/9076381-why-is-there-a-charge-from-buy-me-a-coffee-on-my-account), [BMC Stripe Connect](https://help.buymeacoffee.com/en/articles/10025793-how-payouts-work-on-accounts-with-stripe-standard-connect), [BMC Verification](https://help.buymeacoffee.com/en/articles/8094759-how-to-submit-your-details-for-user-verification)) | Voluntary support marked non-refundable in BMC policy (creator can refund); **$15 US** non-refundable chargeback fee (7-day window to submit evidence). ([BMC Refunds](https://help.buymeacoffee.com/en/articles/8722330-buy-me-a-coffee-refund-policy), [BMC Chargebacks](https://help.buymeacoffee.com/en/articles/7917540-how-buy-me-a-coffee-handles-chargebacks-for-creators)) | Create BMC account, complete Stripe Standard Connect + government ID KYC, submit proof of `wootywoot.com` / YouTube for BMC review, hand us the public URL. |
| **PayPal.Me** | Personal links are **forbidden for commercial/creator tips** by PayPal Terms. **PayPal Business US:** **3.49% + $0.49** (PayPal Checkout / Guest / Venmo / All Other Commercial) or **2.99% + $0.49** (standard card) + **1.50%** international. High $0.49 fixed fee eats small tips. ([PayPal.Me Terms](https://www.paypal.com/paypalme/pages/terms), [PayPal US Business Fees](https://www.paypal.com/us/business/paypal-business-fees)) | Clunky for non-PayPal users (requires PayPal account or limited Guest Checkout), no native tip-jar UX or multi-preset wall. ([PayPal.Me FAQ](https://www.paypal.com/us/cshelp/article/paypalme-frequently-asked-questions-help432)) | **Worst privacy risk:** PayPal.Me Terms state your public page displays your **name or business name, photo/logo, and city**. A **Personal** account exposes Andrew's **full legal name, email, and city** to anyone visiting the link. Even Business shows registered business name + city + support email. ([PayPal.Me Terms](https://www.paypal.com/paypalme/pages/terms)) | No refund fee, but PayPal **keeps the original transaction fee**. Standard US dispute fee **$15.00 USD** ($30.00 high-volume). ([PayPal US Business Fees](https://www.paypal.com/us/business/paypal-business-fees)) | Open/upgrade to a dedicated PayPal Business account with DBA/brand name, verify legal name & non-PO-box home address, create PayPal.Me URL. |
| **GitHub Sponsors** | **0% total fee** on personal-account sponsorships (GitHub covers processing; 100% to developer); up to 6% on org sponsorships ([GitHub Sponsors Billing](https://docs.github.com/en/billing/concepts/third-party-payments/github-sponsors)) | **High friction for gamers:** every tipper **must sign in to a GitHub account**; cards/Patreon only (no PayPal since Feb 2023, no one-tap Apple/Google Pay guest checkout). ([About Sponsorships](https://docs.github.com/en/sponsors/sponsoring-open-source-contributors/about-sponsorships-fees-and-taxes)) | Tied to GitHub profile (`@itsandyd`). Payouts via Stripe Connect on the 22nd of the month, with a **60-day probation hold** on first payment. ([Sponsors Terms](https://docs.github.com/en/site-policy/github-terms/github-sponsors-additional-terms)) | GitHub does not process refunds (developer handles directly); chargebacks governed by Stripe terms. ([Sponsors Terms](https://docs.github.com/en/site-policy/github-terms/github-sponsors-additional-terms)) | Enable 2FA on GitHub, apply for GitHub Sponsors approval, connect Stripe Connect + tax/bank info, wait for review + 60-day first-payout hold. |

### Single Best Recommendation

**Use a hosted external link to Ko-fi (Free tier, 0% platform fee on one-time tips) connected to Stripe only (skip PayPal).**

Why this wins over every alternative:
1. **Lowest fees with real tip-jar UX:** Matches direct Stripe on fees (**0% platform fee + 2.9% + $0.30**), beating Buy Me a Coffee (5% + 0.5% payout) and PayPal Business (3.49% + $0.49), while giving WoW players and YouTube viewers a familiar, frictionless guest-checkout tip jar with Apple Pay, Google Pay, cards, and optional tip notes.
2. **Best privacy control:** Keeping PayPal disconnected avoids PayPal's Personal-account legal-name/city leak, and connecting a Wooty-branded Stripe account lets Andrew control the statement descriptor (`WOOTYWOOT.COM`), creator email, and non-residential business details.
3. **CurseForge-native:** Ko-fi is explicitly named in CurseForge's Moderation Policies as an allowed personal donation platform and integrates cleanly with CurseForge's built-in `Donation Method` button.
4. **Zero payment code in `wootywoot`:** Adding one public URL to `site.config.ts` keeps all checkout, PCI, receipts, and dispute infrastructure on Ko-fi/Stripe—no backend payment endpoints, no webhooks, no secrets, and no payment-code attack surface.

*(Fallback: If Andrew strongly prefers not to create a Ko-fi account at all, a **Direct Stripe Payment Link** using `Customers choose what to pay` on a **dedicated Wooty-branded Stripe account** is the cleanest runner-up—just never reuse a Stripe account whose public details/descriptor belong to PausePlayRepeat or another unrelated business.)*

---

## 5. In-Game Gold Option & Blizzard Risk Analysis

Andrew originally suggested: *"tip me in-game, like gold, at WootyWoot on the Horde side PVP, or go to wootywoot.com and just tip me directly there."*

### 5.1 Blizzard UI Add-On Development Policy (Hard Rules)
Source: [Blizzard UI Add-On Development Policy](https://us.forums.blizzard.com/en/wow/t/ui-add-on-development-policy/24534)
- **Rule 1 (Free of charge):** Add-ons must be 100% free. No premium versions, no paid features, no unlocking anything via cash tips or in-game gold.
- **Rule 4 & 5 (No ads / no in-game donation requests):** *"Add-ons may not include requests for donations... such requests should be limited to the add-on website or distribution site and should not appear in the game."* → **Zero tip buttons, tip prompts, or donation links inside Wooty Portals or any Wooty add-on.**
- **Rule 7 (EULA / ToU):** Must follow the [Blizzard EULA](https://www.blizzard.com/en-us/legal/fba4d00f-c7e4-4883-b8b9-1b4500a402ea/blizzard-end-user-license-agreement)—never connect in-game gold to real money, never offer anything in exchange for gold, and never imply perks.

### 5.2 CRITICAL Account-Risk Warning: Receiving Mailed Gold from Strangers in WoW Forever
Asking strangers on `wootywoot.com` or CurseForge to mail in-game gold to `WootyWoot` carries a **serious, documented Blizzard account-action risk**—which Andrew's own YouTube channel (`@itswootywoot`) literally published a Short about **today (2026-12-29, 14:00 Taipei)** ([vUJ6ZesAZig](https://youtube.com/shorts/vUJ6ZesAZig), *"Free Gold Can Risk Your WoW Forever Account"*; vault research note: `/Users/adysart/wow-reels/vault/Videos/Free gold account risk Short Dec25.md`):

- **[Kaivax, Oct 1, 2026 — Actions Taken Against Botting and RMT](https://us.forums.blizzard.com/en/wow/t/actions-taken-against-botting-and-rmt/2368705):** Blizzard added an in-game warning on stranger trades/mail in WoW Forever: *"Be wary of accepting gold from unknown or suspicious sources. If the provider is engaged in Real Money Transactions, you could put your account at risk of closure."* And stated: *"any account belonging to any player that is found to have participated in generating, selling, buying, or receiving illicit gold is subject to the gold being removed, account suspensions, or permanent account closures."*
- **[Kaivax, Sep 28, 2026](https://us.forums.blizzard.com/en/wow/t/2364933/43):** *"If it becomes apparent that a recipient knew or should-have-known that gold wasn't from a legitimate source, they may be subject to account actions as well,"* urging players *"to be very cautious when it comes to accepting gifts from strangers or other one-sided transactions."*
- **[Kaivax, Oct 13, 2026 — Temporary Economy Holds for RMT](https://us.forums.blizzard.com/en/wow/t/temporary-economy-holds-for-rmt/2381433):** Suspected accounts can be placed on a **Temporary Economy Hold** (blocking trade, mail, guild bank, and Auction House while Blizzard investigates), with Blizzard explicitly noting *"There may be false positives."*
- **[Kaivax, Jul 30, 2025](https://us.forums.blizzard.com/en/wow/t/buying-gold-from-third-parties-is-forbidden/2139797/1):** *"you should only accept gold from players that you know, or through crafting or profession agreements made using in-game chat."*
- **[Blizzard Support / Orlyia, Jan 20, 2025](https://us.forums.blizzard.com/en/wow/t/randomly-sent-gold-by-a-stranger/2047590):** Confirmed that filing a support ticket when a stranger mails unexpected gold is *"exactly the correct course of action."*

**Why we strongly recommend OMITTING the in-game gold mail option:**
1. **Direct risk to Andrew's WoW account:** Inviting strangers from the internet to mail one-sided gold to `WootyWoot` means Andrew cannot verify whether any sender bought/botted their gold (or whether a griefer intentionally sends tainted gold). One bad mail could trigger a Temporary Economy Hold, suspension, or permanent closure.
2. **Direct contradiction with today's Short (`vUJ6ZesAZig`):** Telling viewers *"Don't know them? Don't take it"* on YouTube while putting *"Mail free gold to WootyWoot"* on `wootywoot.com` undermines both Andrew's advice and his own safety.
3. **Realm ambiguity:** Vault records (`Faction balance PvP Nov10.md`, `Plan Magetunnel integration 2026-12-09.md`) confirm WoW Forever uses regional PvP rulesets (North America / EU, one faction per PvP ruleset). If Andrew still chooses to include an in-game gold line despite the RMT risk, we will need him to confirm his exact region (`US` vs `EU`) and exact in-game realm/character address.

---

## 6. CurseForge Link Coordination (for Wooty · Portals)

Checked against CurseForge's official support documentation:
- [CurseForge Moderation Policies](https://support.curseforge.com/support/solutions/articles/9000197279-moderation-policies) (updated Oct 22, 2026)
- [CurseForge Project Submission Guide and Tips](https://support.curseforge.com/support/solutions/articles/9000199552-project-submission-guide-and-tips)
- [Supported HTML Tags & CSS for Project Descriptions](https://support.curseforge.com/support/solutions/articles/9000284625-supported-html-tags-css-for-project-descriptions)

### Verified CurseForge Rules
1. **Built-in `Donation Method` field:** Under *Project Tab → Select Project → Donation Method*, CurseForge lets the project owner configure **one** supported donation method (e.g., Ko-fi, Patreon, PayPal) to display a visible one-click Donate button on the project page.
2. **Description links:** CurseForge explicitly allows `"Personal donations (such as ko-fi, Patreon, etc..)"` and `"Personal websites"` in the project description, subject to three strict rules:
   - Must appear **at the bottom of the page, following the project description**.
   - Must be of **reasonable/civil size** so it doesn't overwhelm or distract from the add-on info.
   - Must **never advertise paywalled or donor-exclusive features**, and must obey the game developer's EULA/ToS (Blizzard's UI Add-On Policy).
3. **HTML linkouts:** Standard `<a href="https://...">` links to `wootywoot.com/tip` and `ko-fi.com/...` are allowed (only iframe embeds are restricted to CurseForge's whitelisted domains).

### Coordination Plan (after Andrew approves)
- **Inside the add-on (`wooty-portals` Lua/UI):** **Zero** tip buttons, **zero** donation text, **zero** tip URLs.
- **CurseForge `Donation Method` field (Wooty · Portals / Andrew):** Set to Andrew's Ko-fi URL (once created).
- **CurseForge Project Description (bottom footer only):** Add one modest line at the very end, e.g.:
  > *Wooty Portals is 100% free and open source. Optional tips are welcome at [wootywoot.com/tip](https://wootywoot.com/tip) — tipping never unlocks features or perks.*

---

## 7. What's Included / What's Not Included

### Included (once spec is approved)
- Typed `support` configuration block in `site.config.ts` (public tip URL, provider label, voluntary/no-perks note — no secrets).
- New game-neutral `/tip` route (`src/app/tip/page.tsx`) matching `wootywoot`'s dark-first/light design tokens, troll mascot banner, clear no-perks/voluntary disclosure, external CTA button (`target="_blank" rel="noopener noreferrer"`), and "Free ways to help" links (YouTube, GitHub, Discord).
- Register `/tip` in `src/app/sitemap.ts` and canonical metadata (`buildAlternates("/tip")`).
- Subtle `Tip Jar` links in:
  - `src/components/SiteFooter.tsx`
  - `src/app/about/page.tsx` (`Come say hi` CTA card)
  - `src/app/addons/[slug]/page.tsx` sidebar (**official Wooty add-ons only**, `addon.official === true`)
- Unit/static tests (`tests/`) verifying `/tip` config behavior, no-perks disclosure presence, official-only sidebar gating, and sitemap inclusion.
- Coordinated copy guidance handed back to Wooty · Portals for the CurseForge `Donation Method` field and bottom-of-description link.

### Not Included (out of scope for v1)
- **Zero payment code** in `wootywoot` (no Stripe SDK, no Checkout API routes, no webhooks, no Convex payment tables, no payment env secrets).
- **Zero in-game add-on changes** (no tip button, slash command, or donation text in Wooty Portals).
- **Zero paywalls, donor tiers, supporter badges, or exclusive features** on `wootywoot.com` or in any add-on.
- **No recurring subscriptions / memberships / merch shop** in v1 (one-time tips only, keeping Ko-fi at 0% platform fee).
- **No top-navbar button, site-wide banner, or modal popups.**
- **No in-game gold mail prompt** (recommended omitted unless Andrew explicitly overrides in `Q2`).
- **No accounts created, links published, or deploys executed** as part of this planning spec.

---

## 8. Decisions Needed from Andrew (`Q1`–`Q5`)

Each question below is a decision only Andrew can make, worded so `"yes"` accepts the recommended answer:

❓ **Q1 — Provider & setup path**: Should we use a **hosted external link to Ko-fi (Free tier, 0% platform fee on one-time tips)** connected to **Stripe only** (no PayPal), keeping **zero payment code** in `wootywoot`? *(Alternative: a direct Stripe Payment Link if you don't want a Ko-fi account — just on a Wooty-branded Stripe account, not another business's DBA.)*

➡️ Yes — use **Ko-fi (Free, 0% on one-time tips) + Stripe only** as a hosted external link, with zero payment code in `wootywoot`.

---

❓ **Q2 — Drop the in-game gold mail option?**: Because Blizzard's WoW Forever RMT policy warns that receiving illicit gold from strangers can trigger gold removal, Temporary Economy Holds, or account closure—and your own Short published today (`vUJ6ZesAZig`, *"Free Gold Can Risk Your WoW Forever Account"*) tells players not to accept free gold from strangers—should we **omit** the "mail gold to WootyWoot" option from the website and CurseForge and stick to cash tips via `/tip` only? *(If you still want an in-game gold line despite the account risk, tell us your exact region — US or EU — and realm name.)*

➡️ Yes — **omit** the in-game gold mail option to protect your WoW account and stay consistent with today's Short.

---

❓ **Q3 — Where the tip jar lives on `wootywoot.com`**: Should we put the tip jar on a dedicated, game-neutral **`/tip`** page linked from the **site footer** (`Tip Jar`), the **`/about`** page CTA card, and the right sidebar on **official Wooty add-on pages** (`/addons/wooty-portals`, not community add-ons like Wooty Lockpicking), while keeping the top nav bar and homepage hero uncluttered?

➡️ Yes — dedicated **`/tip`** page + subtle links in the footer, `/about`, and official add-on sidebars (no top-nav clutter or popups).

---

❓ **Q4 — Brand identity & personal privacy on receipts/statements**: Will you configure the tip processor under a **WootyWoot brand identity** (display name `Wooty` / `WootyWoot`, Stripe statement descriptor `WOOTYWOOT.COM`, a dedicated creator/support email, and a non-residential business/registered address in Stripe Public Details—separate from PausePlayRepeat or personal PayPal) so your personal legal name, personal Gmail, and home address stay off receipts and bank statements?

➡️ Yes — set up under WootyWoot brand details (dedicated support email, `WOOTYWOOT.COM` descriptor, non-home business address, and no personal PayPal).

---

❓ **Q5 — CurseForge link coordination (with Wooty · Portals)**: On the Wooty Portals CurseForge page, should we point CurseForge's built-in **Donation Method** button to your Ko-fi URL and add one modest bottom-of-description link to `wootywoot.com/tip` (with zero tip buttons or donation text inside the add-on itself per Blizzard's policy)?

➡️ Yes — set CurseForge's Donation Method to Ko-fi and add one modest bottom-of-description link to `wootywoot.com/tip`, with nothing inside the add-on.

---

## 9. Domain Vocabulary (`GLOSSARY.md` Check)

Checked against `GLOSSARY.md` and `.claude/skills/domain-modeling/SKILL.md`:
- No existing glossary term (`Game`, `Current Game`, `Add-on`, `Guide`, `Video`, `Resource`, `Member`, `Admin`, `Bookmark`, `Comment`, `Submission`) conflicts with the tip jar feature.
- Because v1 is a single hosted external link (not a persisted database entity or workflow), **no new glossary term is strictly required**.
- Optional post-approval addition (if Andrew wants canonical wording locked across site & CurseForge copy): add **Tip Jar** under `### Site & Games` (`_Avoid_: donate, donation, sponsor, premium`) so copy consistently frames tips as voluntary gifts with zero perks and stays aligned with Stripe's tip-vs-charity distinction.
- `GLOSSARY.md` has **not** been modified in this draft; no ADR is needed (swapping a static link is easily reversible).

---

## 10. How We'll Know It's Done (Verification Plan & Rollback)

After Andrew approves this spec and supplies his public tip URL:

1. **Automated checks (in a fresh Neon worktree branch per playbook):**
   - `bun run typecheck` passes with 0 errors.
   - `bun run lint` passes with 0 errors/warnings.
   - `bun test` passes, including new tests covering:
     - `/tip` renders the configured external URL with `rel="noopener noreferrer"` and clear no-perks/voluntary disclosure.
     - Graceful fallback state when `tipUrl` is `null`/unset.
     - Official add-on pages (`official: true`) show the sidebar link to `/tip`; community add-on pages (`official: false`) do **not**.
     - `/tip` appears in `sitemap.ts`.
   - `bun run build` completes cleanly with static/ISR rendering for `/tip`.
2. **Manual pre-deploy spot checks:**
   - Verify light and dark modes on desktop and mobile widths for `/tip`, footer, `/about`, and `/addons/wooty-portals`.
   - Click the external tip link and confirm the destination page displays **WootyWoot** branding (not another business's DBA or Andrew's personal legal name/address) and supports guest checkout + card/Apple Pay/Google Pay with 0% Ko-fi fee enabled (Standard mode toggled off).
   - Confirm against this approved spec that every included item matches and zero out-of-scope items (no payment code, no in-game add-on text, no community-addon tip card, no unapproved gold-mail line) crept in.
3. **Rollback:**
   - Instant safe rollback at any time: set `siteConfig.support.tipUrl = null` (hides the external CTA cleanly) or `git revert` the single feature commit and redeploy—no database migration or payment state to unwind.
