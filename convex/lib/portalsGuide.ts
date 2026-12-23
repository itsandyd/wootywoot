export const PUBLISHED_PORTALS_GUIDE = {
  slug: "selling-portals-with-wooty-portals",
  title: "Selling Portals in WoW Forever with Wooty Portals",
  game: "wow-forever",
  summary:
    "Set up Wooty Portals in WoW Forever: use /wooty open for capital-city shops or On call for Liminal Passage pickups, hold ambiguous buyers with /who, fill food/water orders, and track tips with /wooty stats.",
  topic: "Add-ons",
  draft: false,
  updatedAt: "2026-12-13",
  author: "Wooty",
  readingTime: "4 min read",
  videoId: undefined as string | undefined,
  relatedAddonSlugs: ["wooty-portals"],
  todos: [] as string[],
  ogChips: ["Open Shop vs On Call", "Chat /who Targeting", "Tips & /wooty stats"],
  bodyMarkdown: `**Wooty Portals** watches Trade, General, LFG, whispers, Battle.net whispers, and the \`WootyPortals\` channel for buyers looking for a mage portal, invites matching local players for you, and handles announcements, waiting lists, food and water orders, and tip tracking.

## Quick start

1. Install **Wooty Portals** from [CurseForge](https://www.curseforge.com/wow/addons/wooty-portals) (project \`#1830078\`) or extract the release zip into \`Interface/AddOns/WootyPortals\` and restart **WoW Forever (1.60.1)**.
2. Log in on your mage — the first-run tour opens automatically to walk through channels, portals, and goods. Replay it any time with \`/wooty tour\`.
3. Want to see how the shop bar looks before going live? Run \`/wooty demo\` while your shop is closed to load sample customers. Nothing is sent, invited, or traded, and portal buttons do not cast while demo mode is open.
4. Click **Open shop** on the bar (or run \`/wooty open\`) when you are ready to invite buyers.

> \`/wp\` works as a shortcut for \`/wooty\` unless another add-on already claims \`/wp\`.

## Choose your mode: Open shop vs. On call

Wooty Portals separates stationary capital-city selling from remote travel so you are never pulled out of your stand by accident. The two modes are mutually exclusive — turning one on switches the other off.

### Open shop (stay in a capital city)

Stand in a portal city and click **Open shop**. Wooty watches the channels you enabled, invites valid local buyers, and puts each customer on your shop bar with headings for **Player**, **Going to**, and **Status**.

- Click a city button on the bar to cast the portal and announce it automatically.
- Left-click a customer's name on the bar to target them; right-click their name to open a trade.
- Shift-click the \`x\` on a row (or run \`/wooty block <name>, reason\`) to add someone to your block list.

### On call (remote Liminal Passage pickups)

Click **On call** instead if you want to travel to players resting at remote inns. Your town and available destinations appear in non-mages' **Find a mage** window (\`/wooty\`).

1. Enable **Take remote rides with Liminal Passage** in **Settings › General**.
2. Carry a **Scroll of Liminal Passage** and Runes of Portals.
3. Click **Accept** on an incoming call to invite the passenger.
4. Once you are grouped and both resting at supported inns or capitals, click **Liminal Passage** to travel to them, then open their portal.

## Tune targeting so you skip wrong-city invites

Under **Settings › Targeting**, pick the chat channels to watch and the portals you sell. Out of the box, Wooty skips other mages' adverts, buyers who state they are in a different city, unsupported destinations (such as Winterspring or Booty Bay), skipped classes, and anyone on your block list. It also recognizes common city misspellings (for example, \`"from Ogrimar"\`).

- **Hold ambiguous requests instead of guessing:** Under **Settings › Targeting › Who to skip**, tick **skip requests that don't say where they are** and **Instead of skipping them, hold them on the bar**. Those players wait on the bar with a **/who** button — click it to check their zone, and Wooty invites them if they are in your town or clears the row if they are elsewhere.
- **Check anyone from chat:** Right-click a player's name in chat and choose **Where are they? (/who)**.
- **Add custom keywords and ban words:** Add extra portal words, buy phrases, city aliases, or ignored words (\`*word*\` matches anywhere inside a message).
- **Test before opening:** Run \`/wooty test <sample message>\` to see whether Wooty would invite that line and which rule or keyword decided it.

## Spot notes, messages, and adverts

Everything Wooty whispers, yells, or posts can be customized in **Settings › Messages** using placeholders such as \`%destination%\` and \`%location%\`. Each message can be sent to party chat, always whispered, or switched off individually.

- **Set your spot:** Run \`/wooty spot on top of the bank\` (or edit it in **Settings › Messages**) so \`%location%\` tells customers exactly where to find you.
- **Short city names:** Turn on **Short city names** under **Settings › Messages › Portal announcement** to use \`ORG\`, \`UC\`, \`TB\`, \`SW\`, \`IF\`, and \`DARN\` in your yells and adverts.
- **Post adverts manually:** Click the **AD** button on the bar to post your advert to your chosen channels. Optional repeat posts only on your next key press or click on the game world after your chosen gap — never on an automatic timer.
- **Optional raid marker and rune safety:** You can place a raid marker on yourself so buyers spot you immediately, and Wooty warns you when Runes of Portals run low and stops inviting once you run out.

## Selling food and water alongside portals

Open **Settings › Food & Water** to choose what you offer and set an optional price per stack.

- Orders like \`"wtb 2 stacks water"\` appear directly on the buyer's row. One click opens the trade window, a second click places the stacks in, and you still click Accept yourself.
- Turn on **Invite food and water buyers** (off by default) if you want Wooty to auto-invite food and water customers with the same skip rules.
- **Automatic level check:** When a buyer asks for a food or water level higher than you can supply (such as \`"WTB 55 WATER"\` while you only have rank 6), Wooty skips the invite, adds an order row, and prints a note. Test your current bag stock and Conjure ranks with \`/wooty test water\`.

## Handling busy hours

- **Waiting list & optional raid:** When your party fills up, extra buyers queue in order (up to 10) and get invited as spots open. If you prefer, enable automatic raid conversion in Settings.
- **Buyers already in a group:** Wooty whispers them once to leave their group and retries the invite 30 seconds later (default 2 invites, adjustable from 1 to 5).
- **Buyer invites you first:** Wooty declines their invite and sends your group invite instead.

## Stats, leaderboard, and privacy controls

- Run \`/wooty stats\` to review total tips, profit after runes, your invite-to-tip funnel, top customers, demand by city/location/hour/weekday, non-tippers (with one-click blocking and an optional polite reminder whisper, off by default), and CSV export.
- Run \`/wooty board\` to view weekly and all-time mage totals synced automatically over the hidden **WootyNet** channel (sharing mages also relay recent rows from other peers).
- Customer names and chat never leave your computer. To opt out of sharing totals on the leaderboard, run \`/wooty share off\` (or untick it in **Settings › Stats**). To leave the hidden background channel, run \`/wooty net off\`. To leave the \`WootyPortals\` chat channel, run \`/wooty channel off\`.

## Not a mage? Calling a mage with \`/wooty\`

Non-mages can install Wooty Portals too. Type \`/wooty\` to open **Find a mage**, pick your destination, choose **Meet in town** or **Pick me up**, and click **Call** beside any on-call mage. If nobody is on call, click **Write a request**, pick a channel, and click **Open in chat** to edit and send your message directly in the native chat box.

## Essential slash commands

| Command | What it does |
| --- | --- |
| \`/wooty\` | Open Settings (mages) or **Find a mage** (non-mages) |
| \`/wooty open\` / \`/wooty close\` | Open or close your portal shop |
| \`/wooty show\` / \`/wooty hide\` / \`/wooty reset\` | Show, hide, or reset the portal bar |
| \`/wooty demo\` | Preview sample customers on the bar while closed |
| \`/wooty test <message>\` | Check how targeting reads a sample chat line |
| \`/wooty test water\` | Check the food and water level gate against your bags and ranks |
| \`/wooty spot <text>\` | Append a spot note to \`%location%\` |
| \`/wooty stats\` / \`/wooty board\` | Open your earnings report or the mage leaderboard |
| \`/wooty block <name>, reason\` | Block a player (undo with \`/wooty unblock <name>\`) |
| \`/wooty tour\` / \`/wooty new\` | Replay the setup tour or reopen What's new |
| \`/wooty share off\` / \`/wooty net off\` | Opt out of leaderboard sharing or hidden WootyNet sync |`,
};
