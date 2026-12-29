# Tip Jar Spec — `wootywoot.com`

**Status:** Plan approved for private preview — live launch (merge + deploy + Ko-fi URL) still waiting for Andrew's preview sign-off  
**Date:** 2026-12-29  
**Repo / Branch:** `wootywoot` (`spec/tip-jar`, local worktree only — not pushed)  
**Collaborating bots:** Wooty · Website (site owner) + Wooty · Portals (add-on & CurseForge coordination)  
**Approval sources (verified at source in T3, Wooty · Portals `53199da5-f67d-4c43-8dd2-0c843dc411aa`):**
- **2026-12-29 18:28:39 & 18:31:04 Taipei (planning):** *"yes to both, plan the tip jar with the Website bot"*
- **2026-12-29 18:43:10 Taipei (five-point tip jar plan):** `"Yeah, we can use coffee. That's fine. I have a PO box. I think Pause Play Repeat. If you look in the emails, it has our PO box listed."`
- **2026-12-29 18:43:45 Taipei (LLC + mailing address confirmation):** Andrew confirmed using `"Pauseplayrepeat LLC"` with Pauseplayrepeat LLC's commercial suite/mailbox address (from `ppr-academy`'s `DESIGN.md` line 10 — kept out of this repo; a commercial suite with a mailbox number, not a literal PO box).
- **Standing approval active through `2026-12-31 20:26 Taipei`:** **Isolated previews** (*"Yes, for 7 days let owners build isolated previews. Test with sample data, show proof and rollback. No merge, deployment or live changes."*).

---

## 1. Status & Approval Gate

- **Current phase: Private isolated preview only.** Per Andrew's 2026-12-29 18:43 approval and the standing isolated-preview approval (through `2026-12-31 20:26 Taipei`), the `/tip` page and links are built on local branch `spec/tip-jar` with the public tip URL empty/`null` by default (0 tip links shown on the live site), and verified with a sample URL in an isolated build copy on `/Volumes/T7 Shield`.
- **Still gated on Andrew's preview sign-off + public Ko-fi URL:** No merge, no `git push`, no PR, no Vercel deploy (not even a preview deploy), no Convex deploy, no accounts created, and no spending until Andrew reviews the preview screenshots, creates his own Ko-fi & WootyWoot Stripe accounts, and provides the public `https://ko-fi.com/...` URL.
- **No mailing address in repo or public pages:** Pauseplayrepeat LLC's street/suite/mailbox address is **never** stored in this repository, spec, code, comments, tests, or any public page on `wootywoot.com`.
- **Hosted external link vs. custom payment code:**
  - This design uses a **hosted external link** (`NEXT_PUBLIC_TIP_JAR_URL`, empty/`null` by default, read via `site.config.ts`). That keeps **zero payment code**, zero payment SDKs, zero webhooks, and zero card/PCI handling inside `wootywoot`.
  - If Andrew later wants **custom payment code** (embedded Stripe Elements, Checkout Sessions API, webhooks, or payment records in Convex), that triggers the **`Bot fixed rules.md` always-ask gate for payment code**, requiring Andrew's specific written yes in Wooty · Website's own thread before writing code.
- **Refunds & disputes gate (`Bot fixed rules.md`):** Regardless of provider, **refunds and dispute/chargeback actions always require Andrew's specific written yes** in the owning thread. No bot may issue a refund or respond to a dispute on its own.
- **Obsidian Specs index note:** Draft spec metadata already filed with Andy Bot for Obsidian's `Specs index.md` (`2026-12-29`, `wootywoot`, `Tip Jar`, `plans/2026-12-29-tip-jar-spec.md`; do not copy the spec into Obsidian).

---

## 2. Goal

Give players and YouTube viewers who enjoy Wooty's free videos, written guides, and open-source add-ons (like Wooty Portals) one clean, low-key, game-neutral place at **`wootywoot.com/tip`** to leave an optional cash tip—while protecting Andrew's personal privacy, keeping `wootywoot` free of payment code, and staying 100% compliant with Blizzard's UI Add-On Development Policy, Blizzard's WoW Forever RMT enforcement, and CurseForge's Moderation Policies.

---

## 3. Current Site Audit (`wootywoot.com`)

Audited on branch `spec/tip-jar`:

- **Stack (`package.json`):** Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.5`, Convex `1.51.2`, Clerk `@clerk/nextjs` `7.15.0`, `lucide-react`, `next-mdx-remote`, `gray-matter`, `remark-gfm`.
- **Existing payment / tip footprint:**
  - **Packages:** None (no Stripe, PayPal, or payment SDKs in `package.json`; zero new packages added).
  - **Routes:** None prior to this branch (no `/tip`, `/support`, `/donate`, or `/api/*` payment routes).
  - **Config & Schema:** `site.config.ts` holds `brand`, `games`, `currentGame`, `videosSection`, `community`, `support`, `nav`, `legal`. No Convex schema changes needed.
  - **Env variables:** Single optional public URL `NEXT_PUBLIC_TIP_JAR_URL` (empty/`null` by default; non-`https://` values ignored). Zero payment secrets.
  - **Copy references:** Every prior `"tip"` occurrence in the repo was either WoW Portals in-game portal tipping (`content/addons/wooty-portals.mdx`, `convex/lib/portalsGuide.ts`) or general prose (`"starter tips"`, `"travel tip"`).
- **Existing navigation & layout constraints:**
  - `SiteHeader.tsx` already holds 6 nav links (`Videos`, `Guides`, `Add-ons`, `Resources`, `Community`, `About`) plus `ThemeToggle`, `Discord`, and Clerk auth controls. Top nav stays uncluttered.
  - `SiteFooter.tsx` has a clean single-row link list (`Videos`, `Guides`, `Add-ons`, `Resources`, `Community`, `Account`, `About`, `Contribute`, `YouTube`, `RSS`).
  - `/addons/[slug]/page.tsx` has a 2-column desktop layout (`lg:grid-cols-3`): main content + right sidebar (`Slash commands`, `Credits`, `Related guides`). Official add-ons are cleanly distinguished by `addon.official === true` (Wooty Portals is `official: true`; community add-ons like LJay's Wooty Lockpicking are `official: false`).
  - `/about/page.tsx` has the purple troll-mascot header, story, Contributors grid, and a bottom `"Come say hi"` CTA bar (`Wooty Discord`, `Contribute on GitHub`, `Explore add-ons`).

### Placement on `wootywoot.com` (Game-Neutral & Safe-by-Default)

1. **Dedicated `/tip` route** (`src/app/tip/page.tsx`):
   - Short, speakable URL for YouTube descriptions, videos, and CurseForge (`wootywoot.com/tip`).
   - Completely game-neutral (works whether Wooty is playing WoW Forever or the next game).
   - Configured via `site.config.ts` (`support.tipUrl` / `getTipJarUrl()` / `hasTipJar()`), reading `NEXT_PUBLIC_TIP_JAR_URL` (must start with `https://`; empty/`null` by default).
   - **When empty/`null` (default):** sets `robots: { index: false, follow: false, nocache: true }`, omits `/tip` from `sitemap.ts`, hides all `Tip Jar` / `Support Wooty` links site-wide, and renders an honest unconfigured state with zero external tip button and free ways to help (YouTube, GitHub, Discord).
   - **When populated with a valid `https://` URL:** emits canonical `/tip`, registers `/tip` in `sitemap.ts`, renders the gold Ko-fi CTA (`target="_blank" rel="noopener noreferrer"`) with clear optional/no-perks/non-tax-deductible disclosure (`"Tips are optional and aren't tax-deductible."` — business income, not gifts), and enables the three subtle site links below.
2. **Site footer (`src/components/SiteFooter.tsx`)**: subtle `Tip Jar` link between `About` and `Contribute` (only when configured).
3. **Official add-on detail sidebar (`src/app/addons/[slug]/page.tsx` via `AddonSupportCard.tsx`)**: compact, low-key `"Support Wooty"` card in the right sidebar **only when `addon.official === true` AND tip jar is configured** (never on community-authored add-ons like Wooty Lockpicking, and never mixed into the CurseForge Download button).
4. **About page (`src/app/about/page.tsx`)**: secondary `Tip Jar` button in the bottom `"Come say hi"` card (only when configured).
5. **Explicitly NOT placed in v1:** sticky top navigation bar, site-wide banners/popups, homepage hero CTA, community add-on pages, in-game gold mail copy, or any LLC name / mailing address on public pages.

*(Note on Lesson 31 / GitHub check: Because this path is a static hosted external link with no third-party payment widgets or embed scripts, no external npm package or third-party code is installed.)*

---

## 4. Provider Comparison & Approved Option

All rates, privacy rules, and dispute policies were checked directly against each provider's own official documentation on 2026-12-29.

### Comparison Table

| Option | Fees (US domestic) | Visitor UX | Personal Details of Andrew Exposed | Refunds & Chargebacks | Setup Andrew Must Do Himself |
| --- | --- | --- | --- | --- | --- |
| **Ko-fi (Free + Stripe only)** ⭐ *Approved* | **0% Ko-fi fee** on one-time tips *(must toggle off default "Standard" 5% mode in Settings → Payment → Advanced → Details → "Prefer 0% on tips")* + Stripe **2.9% + $0.30** ([Ko-fi Fees](https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee), [Ko-fi Standard](https://help.ko-fi.com/hc/en-us/articles/25143210488477-What-is-Ko-fi-Standard), [Stripe Pricing](https://stripe.com/pricing)) | Friendly tip-jar page (`ko-fi.com/<handle>`), preset multiples or custom amount, optional public/private message, **guest checkout (no account required)**, Card + Apple Pay + Google Pay + Link ([Ko-fi Stripe](https://help.ko-fi.com/hc/en-us/articles/360007522474-Connect-your-Stripe-account-and-start-earning), [Apple Pay](https://help.ko-fi.com/hc/en-us/articles/360017645677-Offer-Apple-Pay-to-your-supporters)) | **Ko-fi page:** display name only (real name/address not required). **Ko-fi email confirmation:** display name + creator email. **Stripe statement & receipt:** configurable **Statement Descriptor** (`WOOTYWOOT.COM` / `WOOTYWOOT`) + **Public Details** (public business name, Wooty support email, commercial suite/mailbox **Customer support address**, support phone off). **Stripe receipts** also display legal business name (`Pauseplayrepeat LLC`). **Keep PayPal OFF** (Personal PayPal leaks legal name + email + city). ([Ko-fi Creator Privacy](https://help.ko-fi.com/hc/en-us/articles/115004001294-What-personal-information-is-shared-on-Ko-fi-as-a-creator), [Stripe Receipts](https://docs.stripe.com/receipts)) | Full refunds via Ko-fi up to 180 days (partial via Stripe); original Stripe processing fees **not** returned. Card disputes go to Stripe (**$15 USD** non-refundable dispute fee). ([Ko-fi Refunds](https://help.ko-fi.com/hc/en-us/articles/28169910467869-How-can-a-supporter-get-a-refund), [Stripe Disputes](https://support.stripe.com/embedded-connect/questions/how-disputes-work)) | Open a **separate** WootyWoot Stripe account under `Pauseplayrepeat LLC`, configure Public Details + descriptor, create Ko-fi account, toggle off Standard 5% mode, connect the new WootyWoot Stripe account (PayPal OFF), hand us **only** the public `https://ko-fi.com/...` URL. |
| **Stripe Payment Link (Direct)** *(Runner-up)* | **0% platform fee** + Stripe **2.9% + $0.30** US domestic cards/wallets ([Stripe Pricing](https://stripe.com/pricing)) | Clean Stripe checkout (`buy.stripe.com/...`), no account needed, Card + Apple Pay + Google Pay + Link, `"Customers choose what to pay"`. Feels like store checkout, not a tip jar. ([Payment Links](https://docs.stripe.com/payment-links/create), [Pay-What-You-Want](https://docs.stripe.com/payments/checkout/pay-what-you-want)) | Same Stripe Public Details & receipt rules as above. Reusing Pause Play Repeat's existing Stripe account would leak Pause Play Repeat's branding/descriptor. ([Stripe Public Info](https://docs.stripe.com/get-started/account/set-up?locale=en-GB), [Descriptors](https://docs.stripe.com/get-started/account/statement-descriptors)) | Full/partial refunds in Stripe Dashboard; original **2.9% + $0.30** not returned; **$15 USD** dispute fee. ([Stripe Refunds](https://docs.stripe.com/refunds), [Disputes](https://docs.stripe.com/disputes/how-disputes-work)) | Separate WootyWoot Stripe account + Payment Link. |
| **Buy Me a Coffee** | **5% platform fee** + Stripe **2.9% + $0.30** + **0.5% payout fee** ([BMC Charges](https://help.buymeacoffee.com/en/articles/8105744-how-to-calculate-charges-on-your-payment)) | Smooth tip jar, guest checkout, no PayPal. | Card statement shows "Buy Me a Coffee"; requires Stripe Standard Connect KYC + manual proof review. | **$15 US** non-refundable chargeback fee. | Create BMC + Stripe Standard Connect + verification. |
| **PayPal.Me** | **3.49% + $0.49** (PayPal Business US; Personal forbidden for creator tips) ([PayPal US Business Fees](https://www.paypal.com/us/business/paypal-business-fees)) | Clunky for non-PayPal users. | **Worst privacy risk:** Personal PayPal exposes full legal name, email, and city on the public PayPal.Me page. ([PayPal.Me Terms](https://www.paypal.com/paypalme/pages/terms)) | **$15.00 USD** dispute fee; original fee kept on refunds. | Open/upgrade PayPal Business account. |
| **GitHub Sponsors** | **0% total fee** on personal accounts ([GitHub Sponsors Billing](https://docs.github.com/en/billing/concepts/third-party-payments/github-sponsors)) | High friction: tipper must sign in to GitHub; no one-tap Apple/Google Pay guest checkout. | Tied to GitHub profile (`@itsandyd`); 60-day first-payout hold. | Developer handles refunds; Stripe governs chargebacks. | Enable 2FA, apply, connect Stripe Connect. |

---

## 4.5 Verified LLC, Separate Stripe Account, Suite/Mailbox Address & Public Visibility Rules

Verified directly against Stripe's and Ko-fi's official documentation on 2026-12-29:

### 1. Separate Stripe Account under `Pauseplayrepeat LLC`
- **Allowed & recommended:** Stripe explicitly recommends creating separate Stripe accounts for independent projects/websites that share one legal entity / EIN ([Create and manage multiple Stripe accounts](https://support.stripe.com/questions/create-and-manage-multiple-stripe-accounts)): *"Use separate Stripe accounts for projects, websites, or businesses that operate independently from one another... If your projects or businesses operate under the same legal entity, you can use the same tax ID and business information across multiple accounts. Provide suitable public business information to avoid customer confusion."*
- **How under an existing Stripe login:** In the Stripe Dashboard, click the account name in the top-left corner → **New account** (or sign in with the existing Stripe login during Ko-fi's Connect onboarding; Stripe's single-platform connection policy requires separate accounts per third-party platform anyway — [Security, permissions, and access levels](https://support.stripe.com/questions/security-permissions-and-access-levels-when-connecting-your-stripe-account-to-a-third-party-platform)).
- **Legal Entity Sharing warning:** Stripe's [Legal Entity Sharing](https://support.stripe.com/questions/legal-entity-sharing) lets Andrew select the existing `Pauseplayrepeat LLC` legal entity to reuse its verified EIN/company info. **Important:** Stripe may initially copy business profile / support details from the existing Pause Play Repeat account (copied, not synced) — Andrew **must** immediately edit **Settings → Business → Business details → Public details** on the new WootyWoot account so Pause Play Repeat's website, email, and descriptor do not remain on it.

### 2. Commercial Suite/Mailbox Address vs. PO Box vs. Physical Address on Stripe
Stripe has **three separate address fields** with different rules:
1. **Public details → Customer support address (`business_profile.support_address`):** **Commercial suite/mailbox accepted.** Stripe's [Receipts](https://docs.stripe.com/receipts) and [Customize invoices](https://docs.stripe.com/invoicing/customize) docs treat `Customer support address` as a separate customer-facing mailing address (if left blank, Stripe falls back to the legal `Business address`). Ko-fi's official [Connect your Stripe account](https://help.ko-fi.com/hc/en-us/articles/360007522474-Connect-your-Stripe-account-and-start-earning) guide explicitly notes creators use virtual mailboxes here for privacy. **Action:** Set `Customer support address` to Pauseplayrepeat LLC's commercial suite/mailbox address (from `ppr-academy`'s `DESIGN.md` line 10 — kept out of this repo).
2. **Legal / Registered business address (`Settings → Business → Business details → Business address`):** Stripe's [Requirements for having a US Stripe account](https://support.stripe.com/questions/requirements-for-having-a-us-stripe-account) and [Update your business address](https://support.stripe.com/questions/update-your-business-address) require a valid physical US operating address and reject literal PO Boxes, Highway Contract Boxes, and private mailboxes. Stripe's stricter July 1, 2025 automated CMRA / virtual-mailbox / registered-agent screening applies **only to Issuing, Treasury, Opal, and Corporate Card accounts** — Stripe explicitly confirms those accounts *"will still be able to use Stripe for payment processing and other products"* ([Physical presence requirement FAQ](https://support.stripe.com/questions/physical-presence-requirement-faq), [Address validation](https://docs.stripe.com/issuing/commercial-compliance/address-validation)). If Andrew uses **Legal Entity Sharing** with `Pauseplayrepeat LLC`, Stripe reuses the already-verified legal entity address on file (and if Stripe ever requests proof of business address under [Verifying your business address](https://support.stripe.com/questions/verifying-your-business-address), it asks for a lease, utility bill, tax return, or Articles of Organization). Because `Customer support address` overrides what appears on customer receipts, the legal business address stays off receipts as long as `Customer support address` is populated.
3. **Personal Representative / Beneficial Owner (25%+) address (KYC):** Required by US law (name, DOB, residential address, SSN — [Beneficial Ownership Requirements: United States](https://support.stripe.com/questions/beneficial-ownership-requirements-united-states), [KYC obligations](https://support.stripe.com/questions/know-your-customer-obligations)). **Strictly private** — visible only to the Stripe account owner and admins, **never** shown to tippers or customers ([Submit beneficial ownership information](https://support.stripe.com/questions/submit-beneficial-ownership-information-from-the-stripe-dashboard)).

### 3. Ko-fi Name, Email & Address Rules
- **Signup:** Ko-fi requires only basic account details (email, password, handle, display name). **Real legal name and street/mailing address are NOT required** unless selling/shipping physical shop items ([What personal information is shared on Ko-fi as a creator?](https://help.ko-fi.com/hc/en-us/articles/115004001294-What-personal-information-is-shared-on-Ko-fi-as-a-creator)).
- **Public Ko-fi page:** Displays display name (`Wooty` / `WootyWoot`) and bio/handle only. No email, real name, or mailing address.
- **Ko-fi email confirmation:** Displays creator **display name** + **Ko-fi account email** ([Connect your Stripe account](https://help.ko-fi.com/hc/en-us/articles/360007522474-Connect-your-Stripe-account-and-start-earning)). Use a dedicated Wooty email (never personal Gmail).

### 4. Public Business Name, Statement Descriptor & DBA Rules
- **Public Business Name (DBA):** Set to `WootyWoot` and Website URL to `https://wootywoot.com` on the new Stripe account while keeping IRS Legal Business Name as `Pauseplayrepeat LLC` ([IRS documentation must match](https://support.stripe.com/questions/irs-documentation-must-match-business-name-and-tax-id-number-(tin)-for-us-based-businesses)).
- **Statement Descriptor:** Set Statement Descriptor to **`WOOTYWOOT.COM`** (13 chars; fits 5–22 char rule) and Shortened Descriptor (prefix) to **`WOOTYWOOT`** (9 chars; fits 2–10 char prefix rule without truncation). Per [Statement descriptors](https://docs.stripe.com/get-started/account/statement-descriptors) and [What is a statement descriptor](https://support.stripe.com/questions/what-is-a-statement-descriptor-and-how-do-i-update-it), Stripe's US matching algorithm checks descriptors against your **DBA, website URL, or legal entity name**, and explicitly permits a clear website URL.
- **DBA filing caveat:** No state DBA certificate is required during normal onboarding when matching your brand/website URL. However, if Stripe ever triggers a manual further-review check ([Supporting documents to further review the account](https://support.stripe.com/questions/supporting-documents-to-further-review-the-account)), Stripe lists a state **DBA / Fictitious Business Name statement** alongside the IRS EIN letter (CP 575) as a supporting document for operating under a trade name different from the LLC's legal name.

### 5. Exact Public Visibility Map (What Tippers See)

| Touchpoint | Name Shown | Email Shown | Address Shown | Notes & Source |
| --- | --- | --- | --- | --- |
| **a. Ko-fi public page** | Display name (`Wooty` / `WootyWoot`) | None | None | Real name & address never shown ([Ko-fi Creator Privacy](https://help.ko-fi.com/hc/en-us/articles/115004001294-What-personal-information-is-shared-on-Ko-fi-as-a-creator)). |
| **b. Ko-fi confirmation email** | Display name (`Wooty` / `WootyWoot`) | Ko-fi account email (use dedicated Wooty email) | None | Always sent by Ko-fi after a tip ([Ko-fi Stripe Guide](https://help.ko-fi.com/hc/en-us/articles/360007522474-Connect-your-Stripe-account-and-start-earning)). |
| **c. Card / bank statement** | Statement descriptor (`WOOTYWOOT.COM` / `WOOTYWOOT`) | None | None *(some card issuers display merchant city/state or bank-mapped friendly name)* | Keep **Show phone number on receipts/statements** OFF. Amex may show `Stripe` while pending for ~48h ([Stripe Descriptors](https://docs.stripe.com/get-started/account/statement-descriptors), [Friendly Names](https://support.stripe.com/questions/why-do-customers-see-statement-descriptors-that-don-t-match-what-i-ve-set-in-stripe)). |
| **d. Stripe receipt email / hosted receipt URL** | Public business name / descriptor **AND** Legal business name (`Pauseplayrepeat LLC` — required by Stripe compliance) | Stripe Customer support email (dedicated Wooty email) | Stripe **Customer support address** (Pauseplayrepeat LLC's commercial suite/mailbox address) | Per [Stripe Receipts](https://docs.stripe.com/receipts), compliance requires Legal business name, Customer support address, Customer support email, and Privacy policy URL on receipts. Ko-fi's FAQ states Stripe also sends a receipt; note that if Ko-fi passes `receipt_email` on the direct-charge PaymentIntent, Stripe emails a receipt even if `Successful payments` is toggled off in Stripe Dashboard. |
| **e. Card dispute / bank lookup / Stripe Charge Lookup** | Public business name (`WootyWoot`), statement descriptor, and (in bank/network dispute records) legal entity (`Pauseplayrepeat LLC`) | Customer support email (dedicated Wooty email) | Public Customer support address / city (suite/mailbox address) | Via [Stripe Charge Lookup](https://support.stripe.com/charge-lookup) or issuing bank ([Disputing a purchase](https://support.stripe.com/questions/disputing-a-purchase-made-through-stripe)). |

### 6. Explicit Leak Check
- **Where `Pauseplayrepeat LLC` and its commercial suite/mailbox address can still appear:** On **Stripe email/web receipts** (required by Stripe receipt compliance) and in **bank dispute / charge-lookup records** if a tipper looks up or disputes a charge. **Nowhere** on `wootywoot.com`, Ko-fi's public page, or Ko-fi's confirmation email.
- **Can Andrew's personal legal name or personal home address EVER be shown to tippers?**
  - **No — provided all four safeguards are followed:**
    1. Account legal entity is **`Pauseplayrepeat LLC` (Company/LLC)** — NOT Individual / Sole Proprietor.
    2. **Customer support address** in Stripe Public Details is explicitly filled with **Pauseplayrepeat LLC's commercial suite/mailbox address** (leaving it blank makes Stripe fall back to the legal `Business address` on receipts!).
    3. Ko-fi email & Stripe Customer support email both use a **dedicated Wooty email** (not personal Gmail), **Show support phone number** is toggled **OFF**, and **PayPal is NOT connected**.
    4. Andrew's personal KYC details (representative/beneficial owner legal name, DOB, SSN, residential address) are **never displayed to customers or tippers** — Stripe restricts them to the account owner and admins ([Submit beneficial ownership information](https://support.stripe.com/questions/submit-beneficial-ownership-information-from-the-stripe-dashboard)).

---

## 5. In-Game Gold Option & Blizzard Risk Analysis

Andrew originally floated an in-game gold mail option, then accepted the five-point plan omitting it on 2026-12-29 18:43:10 Taipei.

### 5.1 Blizzard UI Add-On Development Policy (Hard Rules)
Source: [Blizzard UI Add-On Development Policy](https://us.forums.blizzard.com/en/wow/t/ui-add-on-development-policy/24534)
- **Rule 1 (Free of charge):** Add-ons must be 100% free. No premium versions, no paid features, no unlocking anything via cash tips or in-game gold.
- **Rule 4 & 5 (No ads / no in-game donation requests):** Zero tip buttons, tip prompts, or donation links inside Wooty Portals or any Wooty add-on.
- **Rule 7 (EULA / ToU):** Never connect in-game gold to real money or offer perks.

### 5.2 Account-Risk Basis for Omitting In-Game Gold Mail
Blizzard's WoW Forever RMT enforcement ([Kaivax Oct 1, 2026](https://us.forums.blizzard.com/en/wow/t/actions-taken-against-botting-and-rmt/2368705), [Sep 28, 2026](https://us.forums.blizzard.com/en/wow/t/2364933/43), [Temporary Economy Holds Oct 13, 2026](https://us.forums.blizzard.com/en/wow/t/temporary-economy-holds-for-rmt/2381433)) warns that accepting mailed gold from strangers can trigger gold removal, Temporary Economy Holds, suspension, or permanent account closure—the exact warning Andrew's own Short (`vUJ6ZesAZig`, 2026-12-29) gave viewers. Therefore, **zero in-game gold mail copy** appears anywhere on `/tip` or CurseForge.

---

## 6. CurseForge Link Coordination (for Wooty · Portals)

Checked against [CurseForge Moderation Policies](https://support.curseforge.com/support/solutions/articles/9000197279-moderation-policies), [Project Submission Guide](https://support.curseforge.com/support/solutions/articles/9000199552-project-submission-guide-and-tips), and [Supported HTML Tags](https://support.curseforge.com/support/solutions/articles/9000284625-supported-html-tags-css-for-project-descriptions):

- **Inside the add-on (`wooty-portals` Lua/UI):** **Zero** tip buttons, **zero** donation text, **zero** tip URLs.
- **CurseForge `Donation Method` field (after live launch):** Set to Andrew's public Ko-fi URL.
- **CurseForge Project Description (bottom footer only, after live launch):** One modest line at the very end:
  > *Wooty Portals is 100% free and open source. Optional tips are welcome at [wootywoot.com/tip](https://wootywoot.com/tip) — tipping never unlocks features or perks.*

---

## 7. What's Included / What's Not Included

### Included (built in private preview on `spec/tip-jar`)
- Typed `support` configuration block + `parseTipJarUrl`, `getTipJarUrl`, `hasTipJar` helpers in `site.config.ts` reading `NEXT_PUBLIC_TIP_JAR_URL` (empty/`null` by default; must start with `https://`).
- New game-neutral `/tip` route (`src/app/tip/page.tsx`) with:
  - Default empty state (`robots: noindex, nofollow, nocache`, honest "Tip jar isn't live yet" message, zero external tip button, "Free ways to help" links).
  - Configured preview/live state (canonical `/tip`, gold Ko-fi CTA with `target="_blank" rel="noopener noreferrer"`, optional/no-perks/non-tax-deductible disclosure reading `"Tips are optional and aren't tax-deductible."`, "Free ways to help" links).
- Conditional registration of `/tip` in `src/app/sitemap.ts` (omitted when empty; included when configured).
- Conditional subtle links (all hidden when `tipUrl` is empty/`null`):
  - `src/components/SiteFooter.tsx` (`Tip Jar` link next to `About` / `Contribute`)
  - `src/app/about/page.tsx` (`Tip Jar` secondary button in `"Come say hi"` card)
  - `src/components/AddonSupportCard.tsx` wired into `src/app/addons/[slug]/page.tsx` right sidebar (**only when `addon.official === true` AND configured**).
- Unit tests (`tests/tip-jar.test.ts`) verifying both empty and populated states, official-only add-on gating, sitemap gating, metadata robots/canonical, zero in-game gold wording, and zero LLC/mailing-address leakage.

### Not Included (out of scope for v1)
- **Zero payment code** in `wootywoot` (no Stripe SDK, PayPal SDK, Checkout API routes, webhooks, payment env secrets, or new npm packages).
- **Zero mailing address or LLC name** in the repo's app code or public pages.
- **Zero in-game add-on changes** and **zero in-game gold mail prompts**.
- **Zero paywalls, donor tiers, supporter badges, recurring memberships, top-nav links, or popups.**
- **No merge, push, PR, Vercel/Convex deploy, account creation, or spending** until Andrew signs off on the preview and supplies his public Ko-fi URL.

---

## 8. Decisions Made (`Q1`–`Q5`) & Remaining Gate

| # | Decision | Status |
| --- | --- | --- |
| Q1 | Provider: **Ko-fi (Free, 0% on one-time tips) + Stripe only** (no PayPal), hosted external link, zero payment code in `wootywoot` | **Approved** (Andrew, 2026-12-29 18:43:10 Taipei: *"Yeah, we can use coffee. That's fine."*) |
| Q2 | Omit in-game gold mail option (protect WoW account & align with Dec 29 Short) | **Approved** (accepted in five-point plan, 2026-12-29 18:43:10 Taipei) |
| Q3 | Game-neutral `/tip` page + subtle links in Footer, `/about`, and official add-on sidebars only (no top-nav clutter or popups) | **Approved for private preview** (empty by default; live launch awaits preview sign-off) |
| Q4 | Brand & privacy: separate WootyWoot Stripe account under `Pauseplayrepeat LLC`, `WOOTYWOOT.COM` descriptor, dedicated Wooty email, and Pauseplayrepeat LLC's commercial suite/mailbox address as Customer support address (kept out of repo) | **Approved** (Andrew, 2026-12-29 18:43:10 & 18:43:45 Taipei) |
| Q5 | CurseForge: Donation Method → Ko-fi + modest bottom-of-description link to `wootywoot.com/tip`, zero in-game add-on text (Wooty · Portals coordinates after live launch) | **Approved for post-launch** |

**Remaining gate before live launch:** Andrew reviews the private preview screenshots, sets up his own WootyWoot Stripe + Ko-fi accounts (Section 11), gives go-ahead to merge & deploy, and sends back **only** the public `https://ko-fi.com/...` URL.

---

## 9. Domain Vocabulary (`GLOSSARY.md` Check)

Checked against `GLOSSARY.md`: no existing glossary term conflicts with the tip jar feature, and v1 introduces no persisted domain entity. `GLOSSARY.md` stays unchanged; no ADR is needed.

---

## 10. Verification Plan & Rollback

1. **Isolated build & checks on `/Volumes/T7 Shield`** (`build-copy`, keeping internal worktree free of `node_modules` and `.next`):
   - `bun install --frozen-lockfile`, `bun run typecheck`, `bunx tsc -p convex/tsconfig.json --noEmit`, `bun run lint`, `bun test`.
   - **Build A (default empty `NEXT_PUBLIC_TIP_JAR_URL`):** verify `/`, `/about`, `/addons/wooty-portals`, `/tip`, `/sitemap.xml` render 0 tip links/CTAs and `/tip` emits `noindex`.
   - **Build B (sample preview `NEXT_PUBLIC_TIP_JAR_URL=https://ko-fi.com/wootywoot-sample-preview`):** verify HTTP 200 on `/tip`, `/about`, `/addons/wooty-portals`, `/addons/wooty-lockpicking`, `/sitemap.xml`, confirm `wooty-lockpicking` (`official: false`) shows no Support Wooty card, and capture rendered PNG screenshots (desktop dark/light, mobile dark, official add-on sidebar, footer + about) on `/Volumes/T7 Shield`.
2. **Rollback:**
   - **During preview (before merge):** zero live impact (`spec/tip-jar` is local-only and unpushed; delete branch or discard worktree to drop completely).
   - **After future live launch:** remove or clear `NEXT_PUBLIC_TIP_JAR_URL` in Vercel env settings and redeploy (instantly hides all tip links and turns `/tip` to `noindex` unconfigured state), or `git revert` the feature commit. Zero database migrations or payment state to unwind.

---

## 11. Andrew's Ordered Setup Steps (Self-Service)

> **Privacy rule:** You create both accounts yourself. **Never** send any bot your ID, SSN, EIN, bank details, or logins — send back **only** your public `https://ko-fi.com/...` URL when ready to go live.

1. **Open a separate Stripe account for WootyWoot under `Pauseplayrepeat LLC` (do NOT connect Pause Play Repeat's existing Stripe account):**
   - Sign in to your existing Stripe Dashboard, click your account name in the top-left corner → **New account**, and name it `WootyWoot`.
   - Reuse **`Pauseplayrepeat LLC`** via Stripe's Legal Entity Sharing (keeps `Pauseplayrepeat LLC` + its EIN as the legal entity, never Individual/Sole Proprietor).
   - Immediately open **Settings → Business → Business details → Public details** on the new `WootyWoot` account and overwrite any copied Pause Play Repeat fields:
     - **Public business name (DBA):** `WootyWoot`
     - **Website:** `https://wootywoot.com`
     - **Statement descriptor:** `WOOTYWOOT.COM` (Shortened descriptor: `WOOTYWOOT`)
     - **Customer support email:** dedicated Wooty support email (not personal Gmail, not Pause Play Repeat email)
     - **Customer support address:** Pauseplayrepeat LLC's commercial suite/mailbox address (do **not** leave blank, or Stripe falls back to the legal business address on receipts)
     - **Show phone number on receipts / statements:** **OFF** (unless using a dedicated business number)
   - Link the `Pauseplayrepeat LLC` bank account for payouts and verify the account is active for live payments.
2. **Create the Ko-fi account:**
   - Sign up at `ko-fi.com` using the dedicated Wooty email (not personal Gmail).
   - Choose your public handle (e.g., `wootywoot` if available) and set Display Name to **`Wooty`** or **`WootyWoot`**.
   - Leave real legal name and mailing address off your public profile; keep the page focused on one-time tips only (no memberships, shop, or perks).
3. **Turn OFF Ko-fi's default 5% Standard mode (so one-time tips are 0% Ko-fi fee):**
   - In Ko-fi, go to **Settings → Payment**, scroll to **Advanced**, click **Details** on the **Ko-fi Standard** card, and choose **"Prefer 0% on tips"**.
   - Confirm your plan shows **Ko-fi Free (0% on one-time tips)**.
4. **Connect the new WootyWoot Stripe account in Ko-fi — and keep PayPal OFF:**
   - In Ko-fi **Settings → Payment**, connect **Stripe** and select the new **`WootyWoot`** Stripe account (double-check you did not select Pause Play Repeat's Stripe account).
   - Enable card payments + Apple Pay / Google Pay as offered by Stripe.
   - Leave **PayPal disconnected / OFF** (avoids PayPal's higher fees and legal-name/city exposure).
5. **Quick self-check & hand off ONLY the public URL:**
   - Open your `https://ko-fi.com/<your-handle>` page in an incognito window and verify:
     - Only `Wooty` / `WootyWoot` shows (no personal legal name, no home address, no Pause Play Repeat branding).
     - Guest card / Apple Pay / Google Pay tip option works without signing into Ko-fi.
   - Optional: send yourself a $1 test tip on a separate card to confirm the confirmation email, Stripe receipt, and bank statement descriptor (`WOOTYWOOT.COM`) look right.
   - Send back **only** the public `https://ko-fi.com/<your-handle>` URL (never ID, EIN, bank details, or logins) plus your go-ahead to merge and deploy.
