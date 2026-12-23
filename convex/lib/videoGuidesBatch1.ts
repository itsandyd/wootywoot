export interface PublishedGuideCalloutGroup {
  label: string;
  items: string[];
}

export interface PublishedGuideInGameCallout {
  label?: string;
  text: string;
}

export interface PublishedVideoGuideSeed {
  slug: string;
  title: string;
  game: string;
  summary: string;
  topic:
    | "Add-ons"
    | "Dungeons"
    | "Raids"
    | "Patches"
    | "Classes"
    | "Leveling"
    | "PvP";
  draft: false;
  updatedAt: string;
  author: string;
  readingTime: string;
  videoId: string;
  relatedAddonSlugs: string[];
  todos: string[];
  bodyMarkdown: string;
  tldr?: string[];
  callouts?: PublishedGuideCalloutGroup[];
  inGameCallout?: PublishedGuideInGameCallout;
  ogChips?: string[];
}

export interface PublishedVideoNoteSeed {
  videoId: string;
  game: string;
  summary: string;
  guideSlug: string;
  addonSlug?: string;
  draft: false;
  bodyMarkdown: string;
}

export const PUBLISHED_VIDEO_GUIDES_BATCH_1: readonly PublishedVideoGuideSeed[] =
  [
    {
      slug: "wow-forever-dungeons-overview",
      title: "Every New WoW Forever Dungeon Side by Side",
      game: "wow-forever",
      summary:
        "All 9 new WoW Forever dungeons (levels 13–60) side by side: entrances, Dalaran Sewer Key attunement, all 4 five-piece sets (Lordaeron, Dalaran, Krol'dok, Alcaz), recorded drops, and dungeon-wide hotfixes.",
      topic: "Dungeons",
      draft: false,
      updatedAt: "2026-12-13",
      author: "Wooty",
      readingTime: "6 min read",
      videoId: "ibn3bfULyn4",
      relatedAddonSlugs: [],
      todos: [],
      ogChips: ["9 New Dungeons (13–60)", "4 Five-Piece Sets", "Hotfix History"],
      bodyMarkdown: `WoW Forever adds **nine new five-player dungeons** spanning levels **13 through 60**. Below is the full side-by-side reference in level order (not ranked): where each entrance sits, every boss, notable player-recorded drops, all four full five-piece dungeon sets, and Blizzard's dungeon hotfixes since launch.

> **Loot note:** Drop lists reflect items players have seen drop so far across item databases, with no invented drop rates. Quest rewards can still change — always check the in-game tooltip before you roll.

## All 9 new dungeons at a glance

| Dungeon | Levels | Location | Bosses | 5-Piece Set | Dungeon Hotfixes |
| --- | --- | --- | --- | --- | --- |
| **Hall of Thanes** | 13–18 | Beneath Ironforge (Dun Morogh) | 4 | — | None |
| **Ruins of Lordaeron** | 15–20 | Above Undercity (Tirisfal Glades) | 6 + 1 rare | Rotmender's Raiment (Cloth Healer) | Nov 6 quest level |
| **Excavation Site: Wetlands** | 26–31 | Above Whelgar's Excavation (Wetlands) | 4 | — | Dec 1 Muculet Rot |
| **City of Dalaran** | 28–33 | Alterac Mountains (attunement) | 8 | Violet Sorcerer's Vestments (Cloth Caster) | Nov 19 Shade, Dec 1 lever |
| **The Drowned City** | 35–40 | Coast of Stranglethorn Vale | 6 + 3 rares | — | Nov 6, 9, 13, 16 (most hotfixed) |
| **Krol'dok Stronghold** | 40–45 | Riverglades | 6 + 1 rare | Krol'dok Battlegear (Plate Tank) | None |
| **Alcaz Prison** | 48–53 | Alcaz Island (Dustwallow Marsh) | 5 | Defias Enforcer's Garb (Leather) | Nov 9 Zarla loot, Dec 9 Iron Chains |
| **Blackmaw Hold** | 55–60 | Azshara | 7 + 3 rares | — | Nov 6, Nov 16, Dec 1, Dec 4 |
| **The Shaper's Terrace** | 58–60 | Northern Un'Goro Crater | 11 | — | Nov 9 loot/spawn, Nov 19 Poison Shock |

## The 4 dungeons with full 5-piece sets

Four of the nine dungeons drop a five-piece armor set — two pieces from named bosses and the remaining three from regular enemies inside:

| Set | Dungeon (Levels) | Role / Armor | Boss-Dropped Pieces | Trash Pieces |
| --- | --- | --- | --- | --- |
| **Rotmender's Raiment** | Ruins of Lordaeron (15–20) | Cloth (Healer) | Leggings (**The Abandoned**), Treads (**Rath'mael**) | Other 3 pieces |
| **Violet Sorcerer's Vestments** | City of Dalaran (28–33) | Cloth (Caster) | Robes (**Arcanic Enigma**), Mantle (**Shade of the Archmage**) | Other 3 pieces |
| **Krol'dok Battlegear** | Krol'dok Stronghold (40–45) | Plate (Tank) | Helmet & Chest (**Nar'gurk**) | Other 3 pieces |
| **Defias Enforcer's Garb** | Alcaz Prison (48–53) | Leather | Shoulderpads (**The Questioner**), Legguards (**Blazeroar**) | Other 3 pieces |

## Dungeon-by-dungeon breakdown

### 1. Hall of Thanes (Levels 13–18)

- **Entrance:** Beneath Ironforge. Walk into the High Seat (Magni's throne room), turn left into the web-covered passage, and follow it down. Easy trip for Alliance; Horde groups have to make their way into Ironforge.
- **Bosses (4):** Faldrim Anvilmar, Magmatus, Plunder, Durgen Dirgehammer.
- **Notable recorded drops:** **Golemheart Stave** (Plunder), **Fang of Magmatus** dagger (Magmatus), **Durgen's Crescent Axe** (Durgen Dirgehammer). Alliance players can turn in Durgen's head for *Old Ironforge Incursion*, which includes the wand **Deepblaze** among its reward choices.
- **Hotfixes:** None since launch.

### 2. Ruins of Lordaeron (Levels 15–20)

- **Entrance:** In the ruined city above Undercity in Tirisfal Glades. Go through the front gate, and before the keep, take the stairs on your left up to the portal. Short trip for Horde; Alliance travel into Horde territory.
- **Bosses (6 + 1 rare):** The Baron, Witherfang, The Abandoned, Bjork, Viktor the Vile, Rath'mael, plus the rare **Lordaeron Captain**.
- **Notable recorded drops:** **Rotmender's Raiment** (five-piece cloth healer set — Leggings from The Abandoned, Treads from Rath'mael, other three pieces from regular enemies) and **Corpse Chopper** (two-handed axe from Bjork that can chop a humanoid or undead corpse in two to restore health, mana, and rage).
- **Hotfixes:** **Nov 6** — the Abominable Head from The Baron now starts its Horde quest at level 15 instead of 16.

### 3. Excavation Site: Wetlands (Levels 26–31)

- **Entrance:** Above Whelgar's Excavation near Thelgen Rock in the Wetlands. Follow the winding spider path up the hill to a portal in the blue mist. *(Live game range is 26–31; an older Blizzard table listed 24–29.)*
- **Bosses (4):** Saltspine, Shadetooth, Highland Horror, Relic Guardian.
- **Notable recorded drops:** **Golemsight Long Gun** (+6 Agility, Relic Guardian), **Blueprint: Rock Garden** (camp blueprint requiring Mining 140, Relic Guardian), and **Blueprint: Greenhouse** (camp blueprint requiring Herbalism 140, Shadetooth).
- **Hotfixes:** **Dec 1** — an effect inside called **Muculet Rot** was reduced (Blizzard did not specify by how much).

### 4. City of Dalaran (Levels 28–33)

- **Entrance & attunement:** Alterac Mountains. **Attunement required:** Alliance start with *An Alarming Request* from Emissary Jacques in Southshore; Horde start with *Key to the City* and *Prison Break-In* from Magus Wordeen Voidglare in Tarren Mill. Both chains reward the **Dalaran Sewer Key**, and your group enters through the city's sewers.
- **Bosses (8):** Atrexis the Grave Knight, Lyn the Ignored, Arcane Anomaly, Arcanic Enigma, Unstable Sentinel, Mana Devourer, Fel Ancient, Shade of the Archmage.
- **Notable recorded drops:** **Violet Sorcerer's Vestments** (five-piece cloth caster set — Robes from Arcanic Enigma, Mantle from Shade of the Archmage, other three pieces from regular enemies), **Wand of Mana Concentration** (Arcanic Enigma), and **Archmagister's Faceted Pendant** (Shade of the Archmage).
- **Hotfixes:** **Nov 19** — Shade of the Archmage no longer despawns immediately upon entering combat. **Dec 1** — the sewer grate lever no longer gets stuck inactive.

### 5. The Drowned City (Levels 35–40)

- **Entrance:** Off the coast of Stranglethorn Vale, west of Grom'gol. Dive underwater to reach the entrance.
- **Bosses (6 + 3 rares):** Zul'Alai, Var'Taka, Captain Dreadrise, the Deathless Marrow encounter, Primeval Elemental, Min'loth the Serpent, plus three rare spawns.
- **Notable recorded drops:** **Bloodspine Staff** (Deathless Marrow), **Harpoon of Command** (Var'Taka), **Frosty Blunderbuss** (Captain Dreadrise), and **Heart of the Primeval** caster trinket (Primeval Elemental).
- **Hotfixes (most hotfixed of the nine):**
  - **Nov 6:** Entrance portal teleport fixed; erroneous enemy disengage fixed.
  - **Nov 9:** Fixed creatures dealing roughly 30% more damage than intended; toned down the Deathless Marrow fight (25% less health, softer Fireball and Charge hits, and Shield Slam roughly half as often).
  - **Nov 13:** Regular enemies respawn after 2 hours instead of 1 hour.
  - **Nov 16:** Captain Dreadrise can now be stunned.

### 6. Krol'dok Stronghold (Levels 40–45)

- **Entrance:** In the new zone **Riverglades**. Guides place the entrance through a cave west of the large fortress gates on a hill above Sunnyglade in the north of the zone.
- **Bosses (6 + 1 rare):** Slavecrusher Grox, Twilight Commander Zarmok, War Handler Ashka, Nar'gurk, Bossman Toof, Overlord Mugg, plus the rare **Kroog**.
- **Notable recorded drops:** **Krol'dok Battlegear** (five-piece plate tank set with bonus armor, defense, and a heal when you block — Helmet and Chest from Nar'gurk, other three pieces from regular enemies) and fist weapons **Mugg's Jabber** and **Mugg's Crosser** (Overlord Mugg). Turning in the *Eye of Mugg* quest lets you choose **Rock on Stick**, **Bigger Rock on Bigger Stick**, or **Stick No Rock**.
- **Hotfixes:** None since launch.

### 7. Alcaz Prison (Levels 48–53)

- **Entrance:** Alcaz Island off Dustwallow Marsh. Guides place the portal in the basement of the large building on the island — follow the path up the hill to the left of the dock.
- **Bosses (5):** Overseer Wrex, The Questioner, Tidemistress Ca'zass, Katerina the Cleaner, and Zarla Ober (fought as **Blazeroar**).
- **Notable recorded drops:** **Defias Enforcer's Garb** (five-piece leather set — Shoulderpads from The Questioner, Legguards from Blazeroar, other three pieces from regular enemies), **Tidesong Wand** (Tidemistress Ca'zass), and **Zarla's Snack Pouch** trinket (Blazeroar — calls a black dragon whelp to fight for you).
- **Hotfixes:** **Nov 9** — defeating Zarla Ober now drops loot (before that, players reported only the quest item Zarla's Journal). **Dec 9** — Blizzard also fixed the *Man in the Iron Chains* turn-in at Alcaz Prison.

### 8. Blackmaw Hold (Levels 55–60)

- **Entrance:** A furbolg city behind a long-sealed gate in Azshara. Head into the tunnel in the hills north of the Ruins of Eldarath; the instance portal sits deep inside.
- **Bosses (7 + 3 rares):** Impaan the Imprisoner, Bonesnout the Unbroken, Withermaw, Unbound Spirit, Elder Shaman Bloodmane, Blackmaw Behemoth, Varrox Bleakhoof, plus rare spawns.
- **Notable recorded drops:** **Tuskblade Halberd** and **Lucky Shovelnose Tuft** trinket (Bonesnout), **Robes of Dark Summons** (Impaan), **Bleak Eye Shoulderplates** (Varrox), and **Claymore of Two Moons** two-handed sword (rare **Moontouched Wanderer**).
- **Hotfixes:** **Nov 6** — erroneous disengage fix. **Nov 16** — fixed a group of non-elite enemies wrongly dropping full elite loot. **Dec 1** — exterior creatures now leash at a reasonable distance. **Dec 4** — Elder Bloodmane's Purge no longer removes player buffs.
- **Deep dive:** Read our full [Blackmaw Hold Dungeon Guide](/guides/blackmaw-hold-dungeon-guide) for quests, Timbermaw rep, route, and all seven boss fights.

### 9. The Shaper's Terrace (Levels 58–60)

- **Entrance & crystals:** A titan facility in the northern hills of Un'Goro Crater. Bring Power Crystals from around Un'Goro to activate consoles inside — guides list **15 crystals of one color** for each of four summoned bosses: **Blue for Snowtalon**, **Red for Cinder**, **Yellow for Bolt**, and **Green for Vitrix**.
- **Bosses (11):** Includes Titanosaur, Thunderhoof, Direhorn Matriarch, King Op, the four crystal summons, and Nanaya.
- **Notable recorded drops:** **Nanaya's Control Spire** staff and **Legplates of Reinforced Crystal** (Nanaya), plus **Hammer of Thundering Hooves** (Thunderhoof). What the four crystal bosses drop has not been publicly recorded yet.
- **Hotfixes:** **Nov 9** — Vitrix, Snowtalon, and Cinder started dropping loot and higher-level skinning materials, and Cinder now spawns after using the Archival Panel. **Nov 19** — Vitrix's Poison Shock damage was lowered (no number given).
- **Deep dive:** Read our [Shaper's Terrace Prep & Crystals Guide](/guides/shapers-terrace-prep-guide) for the crystal checklist and summon boss tips.

## Changes that apply to every dungeon

| Date | Dungeon-Wide Change |
| --- | --- |
| **Nov 9** | Enemy kills inside dungeons grant **+50% XP**. |
| **Nov 14** | Kills grant **no XP** if anyone in the party is more than **12 levels** above the enemy. |
| **Nov 20** | Instance entry limit reduced to **5 entries per hour** (down from 10). |
| **Dec 1** | Enemies in **level 50+ dungeons** deal **+10% damage**. |
| **Dec 7** | Bind-on-Pickup boss loot can only go to players who were present for the kill. |`,
    },
    {
      slug: "wow-forever-hunter-guide",
      title: "Complete Hunter Guide for WoW Forever (After the Dec 4 Nerf)",
      game: "wow-forever",
      summary:
        "Post-Dec 4 Hunter cheat sheet for WoW Forever: live nerf numbers (Trueshot & Mark 90 AP, Lone Wolf +15%, Volley 30s CD), baseline Aimed Shot at 20, shared cooldowns, all 3 specs, pet tuning, and rotation.",
      topic: "Classes",
      draft: false,
      updatedAt: "2026-12-13",
      author: "Wooty",
      readingTime: "6 min read",
      videoId: "okiF5Nk2yKA",
      relatedAddonSlugs: [],
      todos: [],
      ogChips: [
        "Post-Dec 4 Numbers",
        "All 3 Talent Trees",
        "Shared CDs & Rotation",
      ],
      bodyMarkdown: `Blizzard cut damage across all three Hunter specs in the **December 4 hotfix**. This second-monitor guide lays out the baseline changes from Classic, the live post-nerf numbers, each talent tree, pets, aspects and traps, leveling, stat priorities, a simple rotation, and the five mistakes that cost Hunters the most damage.

## Dec 4 nerf: live numbers at a glance

If an older guide or in-game tooltip shows bigger numbers, it is out of date — Blizzard noted that some tooltips catch up in a later hotfix.

| Ability / Talent | Before Dec 4 | Live After Dec 4 |
| --- | --- | --- |
| **Trueshot Aura** (max rank) | 100 ranged AP | **90 ranged AP** |
| **Hunter's Mark** (max rank) | 143 ranged AP | **90 ranged AP** |
| **Arcane Shot** (all ranks) | Baseline | **About 30% less damage** |
| **Lone Wolf** | +20% damage | **+15% damage** |
| **Volley** | No 30s CD | **30-second cooldown** |
| **Summon Hawk** | Baseline | **About 25% less damage** |
| **Strider Kick** | Separate CD | **Shares cooldown with Aimed Shot & Multi-Shot** |

> **Follow-up hotfix note:** On **December 8**, Blizzard also adjusted Hunter pets (**+25% base health/scaling**, **-20% pet auto-attacks**) and fixed pet hit and an over-reduction on Summon Hawk without publishing new exact Hawk numbers. On **December 10**, Explosive Trap and Frost Trap multi-Hunter coexistence and Entrapment activation were fixed. Keep those adjustments in mind alongside the Dec 4 table above.

## What changed from Classic (every spec)

- **Aimed Shot is baseline:** Every Hunter trains Aimed Shot at **level 20** (no longer a talent). It casts in **2 seconds** (down from 3) and shares a **6-second cooldown** with Multi-Shot.
- **Traps work in combat:** All four traps (Freezing, Frost, Immolation, Explosive) can be dropped mid-fight, but they all share **one 30-second cooldown**.
- **Auto Shot stand-still window:** Auto Shot requires standing still for **0.5 seconds** before it fires, and it continues firing while you cast Aimed Shot.
- **Threat & utility:** **Disengage** sheds twice the threat it did in Classic, and **Eyes of the Beast** lasts **2 minutes** with no talent required.
- **Dead zone remains:** You still cannot shoot anything inside **8 yards** (ranged attacks fire at 8–35 yards).

## The three talent trees

### Beast Mastery (pets & hawks)

- **Summon Hawk (16 points):** A hawk dives on your target and keeps attacking for **18 seconds**; you can have **two hawks** active at once. Shares a cooldown with **Arcane Shot**.
- **Pet & hawk synergy:** **Focused Fire** increases damage for both you and your pet while your pet is out, and **Unleashed Fury** and **Ferocity** apply to your hawks as well.
- **Intimidation:** Requires **Bestial Swiftness** first, and its stunning hit gains **+100% crit chance**.
- **Capstone (31 points):** **Bestial Wrath**.
- **Leveling pick:** Current leveling guides lean toward Beast Mastery because your pet holds the mob while you shoot.

### Marksmanship & Lone Wolf (ranged shots)

- **Lone Wolf:** **+15% damage** while you have no pet out.
- **Careful Aim:** Converts up to **100% of your Intellect** into attack power.
- **Trueshot Aura:** Moved to the **16-point row**, needs no prerequisite, and now buffs your **whole raid** (90 ranged AP at max rank).
- **Sniper Shot (31 points):** **4-second cast**, **45-yard range**, and adds **+10 yards** to your next three shots.
- **Lone Wolf vs. pet:** One current community guide finds that a **1.0-second attack speed cat** still beats Lone Wolf if it stays on the target around **90% of the time**, while **Lone Wolf** wins on heavy-movement fights. *(Single-guide comparison, not independently tested here, and subject to the Dec 8 pet tuning.)*

### Survival (melee & melee weaving)

- **Expose Prey:** Put **Hunter's Mark** on your target and your hits gain a chance to enable **Mongoose Bite** — no dodge needed.
- **Strider Kick (21 points):** Strikes for **100% weapon damage** and grants **+30% run speed for 3 seconds**. Shares a cooldown with **Aimed Shot** and **Multi-Shot**.
- **Lacerating Strikes (31 points):** Adds a bleed effect to **Mongoose Bite**.
- **Entrapment:** Roots everything your trap catches, every time.
- **Aspect of the Beast:** Grants **melee attack power**, forming the backbone of melee Survival.
- **Removed:** **Wyvern Sting** is gone.

## Pets and taming

- **Level 10 unlock:** Your class trainer starts the taming quests at level 10, teaching **Tame Beast**. You can only tame beasts at **your level or lower**.
- **Family standardization + unique abilities:** Every pet family has **Bite** or **Claw**, **Dash** or **Dive**, and one unique family ability:
  - **Bear:** *Swipe* hits 3 targets.
  - **Crocolisk:** *Dismember* reduces healing.
  - **Wolf:** *Furious Howl* raises your party's melee attack power.
  - **Fox (new family):** *Trickster's Dance*.
- **Scaling & health:** Pet stats now grow with your gear (including a share of your crit chance), but player buffs that raise stats no longer reach your pet. A November 10 hotfix trimmed pet health from 150% down to 115% of normal, before the December 8 hotfix bumped pet base health/scaling by +25% and lowered pet auto-attacks by 20%.

## Aspects and traps

- **Aspects (one active at a time):**
  - **Aspect of the Hawk:** Damage aspect — **110 ranged AP** at Rank 6.
  - **Aspect of the Monkey:** Twice the dodge it gave in Classic.
  - **Aspect of the Beast:** Adds **melee attack power**.
  - **Cheetah / Pack:** Faster movement, but taking a hit dazes you.
- **Traps:** Freezing, Frost, Immolation, and Explosive all share one **30-second cooldown** and are still placed at your own feet. You can have **one fire trap and one frost trap** active at the same time. Survival's **Survivalist's Discipline** reduces the trap cooldown.

## Leveling, talents, and stats

- **Talent cadence:** Talents begin at **level 10** with **51 points** by level 60. Every tree now has a one-point talent at **16 points** alongside 11, 21, and 31.
- **Keep your pet while leveling:** Dropping your pet for Lone Wolf costs you your solo tank.
- **Legacy perk & dual spec:** The Legacy system's **Talented** perk can add up to **+5 talent points** (reaching key talents up to 5 levels sooner). **Dual specialization** unlocks at **level 40**, letting you run a pet build and a Lone Wolf build side by side. Visit a major-city class trainer to respec.

### General stat order (current community guides)

Full level-60 testing is still ongoing, so treat this as the general order rather than final math:

1. **Agility:** Each point gives **2 ranged attack power** plus crit chance.
2. **Hit:** One current guide puts the cap against a level 63 raid boss at **9%** with 300 weapon skill, or **6%** with 305 weapon skill.
3. **Haste:** Speeds up **Auto Shot** and your cast times.
4. **Intellect:** Matters more than in Classic because **Careful Aim** converts it into attack power.

## Simple rotation and shared cooldowns

1. **Pre-pull:** Drop an **Immolation Trap** where a single target will stand, or an **Explosive Trap** for packs.
2. **Opener:** Open with **Aimed Shot**, then keep **Serpent Sting** up.
3. **Core loop:** Cast **Aimed Shot** and **Arcane Shot** whenever ready, and use **Rapid Fire** on cooldown.
4. **Spec additions:**
   - **Beast Mastery:** Maintain two **Summon Hawk** casts and use **Bestial Wrath**.
   - **Marksmanship:** Weave in **Sniper Shot**.
5. **Stand still for Auto Shot:** Moving interrupts Auto Shot's 0.5-second fire window and costs you free shots.

### Shared cooldowns to track

| Shared Cooldown Group | Abilities |
| --- | --- |
| **Shot / Kick group** | Aimed Shot, Multi-Shot, Strider Kick |
| **Arcane / Hawk group** | Arcane Shot, Summon Hawk |
| **Trap group (30s)** | Freezing Trap, Frost Trap, Immolation Trap, Explosive Trap |

## 5 mistakes that cost Hunters the most

1. **Fighting in the dead zone:** You cannot shoot inside 8 yards — step out or use melee.
2. **Moving while shooting:** Auto Shot waits for 0.5 seconds of standing still before firing.
3. **Expecting back-to-back traps:** All four traps share one 30-second cooldown.
4. **Trying to tame above your level:** Tame Beast only works on beasts at your level or lower.
5. **Trusting pre-Dec 4 numbers:** Trueshot Aura is 90 AP (not 100), Hunter's Mark is 90 AP (not 143), and Arcane Shot deals about 30% less damage.`,
    },
    {
      slug: "blackmaw-hold-dungeon-guide",
      title: "Blackmaw Hold Dungeon Guide (Levels 55–60)",
      game: "wow-forever",
      summary:
        "Levels 55–60 Azshara dungeon (~38.7, 33.4): kill all 4 Legashi Ritualists before Bonesnout, burn Clawbert before Behemoth, run out on Varrox's Crimson Wrest, bring fear counters, and skip rebuffing on Bloodmane's Purge (Dec 4 hotfix).",
      topic: "Dungeons",
      draft: false,
      updatedAt: "2026-12-13",
      author: "Wooty",
      readingTime: "6 min read",
      videoId: "jFmMSxIntDc",
      relatedAddonSlugs: [],
      todos: [],
      ogChips: ["Levels 55–60", "7 Bosses · Azshara", "Dec 4 Hotfix"],
      tldr: [
        "**Entrance:** Furbolg tunnel in Azshara north of Ruins of Eldarath (**~38.7, 33.4**) — grab Ekkal & Ogtinc quests before zoning in.",
        "**Bonesnout:** Kill all **4 Legashi Ritualists** first (each alive cuts his damage taken by 25%, making him immune with all 4 up).",
        "**Behemoth & Clawbert:** Kill **Clawbert first** so he stops healing the Behemoth, then interrupt **Thunder Roar**.",
        "**Varrox Bleakhoof:** Jump down the pit behind Behemoth; run away from your group if **Crimson Wrest** hits you and stay out of ground pools.",
        "**Dec 4 & Dec 1 hotfixes:** Bloodmane's **Purge no longer strips player buffs**; level 50+ dungeon enemies deal **+10% damage**.",
      ],
      callouts: [
        {
          label: "Tank",
          items: [
            "Leave pull room around **Blackmaw Champions** (Terrifying Roar area fear) and clear around **Withermaw** before pulling.",
            "Pick up **maggot adds** (Withermaw), **ethereal beasts** rushing Elder Bramblesnap (Unbound Spirit), and **two Feral Spirits** (Bloodmane).",
            "Save a defensive cooldown when **Behemoth** eats Clawbert, and drag **Varrox** away from old ground pools.",
          ],
        },
        {
          label: "Healer",
          items: [
            "Bring fear answers (**Fear Ward** / **Tremor Totem**) for Withermaw, Varrox, and Blackmaw Champions, plus disease dispels for Withermaw.",
            "Stay out of melee range on **Bonesnout** to avoid **Stomp**, and spread out on **Bloodmane** if Chain Lightning gets through.",
            "**Dec 4 hotfix:** Do not waste mana rebuffing after Bloodmane's Purge — it no longer removes player buffs.",
          ],
        },
        {
          label: "DPS",
          items: [
            "Swap and AoE **Impaan's imps** immediately and interrupt **Shadow Bolts**.",
            "Kill all **4 Legashi Ritualists** before Bonesnout, follow Bramblesnap's beam to kill **3 Profane Totems**, and burn **Clawbert** before Behemoth.",
            "Interrupt **Chain Lightning**, **Thunder Roar**, and **Shadow Bolt Volley** — and run out from the party if **Crimson Wrest** drags you.",
          ],
        },
      ],
      inGameCallout: {
        label: "Party Chat Quick Briefing (/p)",
        text: "/p Blackmaw Hold quick notes: Kill all 4 Legashi Ritualists before Bonesnout | Follow Bramblesnap's beam for 3 totems | Interrupt Bloodmane Chain Lightning (Purge no longer strips buffs) | Kill Clawbert before Behemoth & kick Thunder Roar | Varrox: run out with Crimson Wrest & stay out of pools.",
      },
      bodyMarkdown: `**Blackmaw Hold** is a five-player WoW Forever dungeon for **levels 55–60**, set inside a corrupted furbolg city beyond a long-sealed gate in **Azshara**. It is large, spans multiple wings and tunnel levels, and two guide makers put a full clear at **just under an hour** — so grab every quest before zoning in.

> **Dec 4 hotfix callout:** Elder Shaman Bloodmane's **Purge can no longer remove player buffs**. Older guides that tell you to rebuff after his Purge are out of date. Also note the **Dec 1 hotfix**: enemies in level 50+ dungeons deal **+10% damage**, and creatures in the exterior part of the hold now leash at a reasonable distance.

## Getting there

- **Zone:** Azshara.
- **Entrance:** Head into the furbolg tunnel in the hills north of the **Ruins of Eldarath** (guide coordinate **~38.7, 33.4**). Follow the tunnel all the way in to reach the instance portal.
- **Travel tip:** If your group has a Warlock, a summon to the tunnel saves everyone the run.

## Quests to grab before you zone in

| Quest | Giver / Location | Requirement | Objective |
| --- | --- | --- | --- |
| **Blackmaw Pouches** | **Ekkal** (near entrance) | None | Collect 5 pouches from mobs inside |
| **Claws That Rend, Tusks That Gore** | **Ogtinc** (just south of Ekkal) | None | Claws from **Withermaw**, tusks from **Bonesnout** |
| **Blackmaw Magic** | Alliance: **Dalaran** · Horde: **Thunder Bluff** | None | **Blackmaw Ritual Totem** from **Elder Shaman Bloodmane** |
| **Beneath Nordrassil → Get to the Roots of It** | Breadcrumb in Azshara → **Darnassus** (A) / **Thunder Bluff** (H) | Short breadcrumb | Click 10 **Nordrassil Root Caps** on walls inside *(may not be enough spawns for all 5 players in one run)* |
| **Blackmaw Reclamation** | Chain starting with **Ekkal** | **Neutral** with Timbermaw Hold | End of Ekkal's chain |
| **The Twin Bears** | Timbermaw chain | **Neutral** with Timbermaw Hold *(reported by guides)* | Dungeon objective |
| **A Lost Memento** | Dropped item inside | Drop-started | **Not shared** — only one player can loot the starter item |

### Quick Timbermaw Hold reputation tip

To reach **Neutral** with Timbermaw Hold quickly, guides recommend farming satyrs in Azshara for horns and handing in **5 horns at a time to Ekkal** for **100 reputation** — or simply running Blackmaw Hold, since dungeon kills and quest turn-ins also award Timbermaw reputation.

## Recommended route & trash warnings

WoW Forever does not have an interior dungeon map, so your group's boss order can differ. Most guides follow this loop:

1. Start outside in **Blackmaw Grove** and take the spiral path up to **Defiled Peak** for **Impaan the Imprisoner**.
2. Return to the main path and clear **Bonesnout's Thicket** (**Bonesnout**) and the **Festering Grotto** cave (**Withermaw**) in whichever order suits your group.
3. Cross the bridge into the hold itself — a multi-level maze of narrow tunnels — and work through to the **Unbound Spirit** and **Elder Shaman Bloodmane**.
4. Continue to the **Blackmaw Behemoth**.
5. Jump down the **hole in the ground behind the Behemoth** to reach the final boss, **Varrox Bleakhoof**.

**Trash warning:** Watch for **Blackmaw Champions** — their **Terrifying Roar** is an area fear. With the **Dec 1 +10% damage** increase for level 50+ dungeons, leave room on pulls so a feared player does not chain into another pack.

## All 7 bosses (second-monitor fight notes)

### 1. Impaan the Imprisoner *(Defiled Peak)*

- **Mechanics:** Caster who throws **Shadow Bolts** and summons **imps**.
- **How to handle:** Swap to the imps immediately and burn them down with AoE (one guide reports Impaan takes heavily reduced damage while imps are alive). Interrupt Shadow Bolts whenever possible.

### 2. Bonesnout the Unbroken *(Bonesnout's Thicket)*

- **Mechanics:** Shielded by **Profane Bulwark** from **four Legashi Ritualists** — each living ritualist reduces his damage taken by **25%**, making him immune while all four live. Also uses **Stomp** in melee.
- **How to handle:** **Kill all four Legashi Ritualists first** before pulling Bonesnout (one guide warns that one ritualist sits back near the start of the dungeon). Once they are dead, ranged and healers stay out of melee range to avoid Stomp.

### 3. Withermaw *(Festering Grotto)*

- **Mechanics:** Diseased bear that spawns **maggot adds**, casts **Intimidating Roar** (fear), and applies diseases. If the tank gets feared, Withermaw runs loose on the party.
- **How to handle:** Clear surrounding trash first so feared players do not pull extra packs. Put **Fear Ward** on the tank or drop a **Tremor Totem**, have the tank pick up maggot adds, and bring someone who can cure diseases.

### 4. Unbound Spirit *(Interior Hold)*

- **Mechanics:** Talk to **Elder Bramblesnap** to start the ritual. The spirit stays immune while **three Profane Totems** are up, and only the totem Bramblesnap is channeling on can be damaged. Ethereal beasts spawn and rush Bramblesnap.
- **How to handle:** Follow Bramblesnap's beam and kill the active totem three times while the tank grabs the ethereal beasts and the group cleaves them down. Once the third totem drops, kill the Unbound Spirit.

### 5. Elder Shaman Bloodmane *(Interior Hold)*

- **Mechanics:** Summons **two Feral Spirits** on the pull, casts **Chain Lightning**, and casts **Purge**. Drops the **Blackmaw Ritual Totem** for *Blackmaw Magic*.
- **How to handle:** Tank grabs both wolves before they reach the healer. Interrupt **Chain Lightning** (or spread out if short on interrupts). **Dec 4 hotfix:** Bloodmane's Purge no longer strips player buffs, so you do not need to rebuff.

### 6. Blackmaw Behemoth & Clawbert *(Interior Hold)*

- **Mechanics:** Paired with **Clawbert**, who heals the Behemoth. When Clawbert's health drops low, the Behemoth eats him, heals, powers up with lightning, and casts **Thunder Roar** (a wide stun).
- **How to handle:** **Kill Clawbert first** — damage on the Behemoth while Clawbert heals is mostly wasted. Tanks should save a defensive cooldown for the eat/lightning phase, and the group should interrupt **Thunder Roar**.

### 7. Varrox Bleakhoof *(Pit Behind Behemoth)*

- **Mechanics:** Satyr dealing heavy shadow damage with **Shadow Bolt Volley**, a fear, and **Crimson Wrest** — which drags a player toward him before that player explodes, damaging everyone nearby and leaving a lasting ground pool.
- **How to handle:** Interrupt Shadow Bolt Volley and bring fear answers (Fear Ward / Tremor Totem). **If Crimson Wrest hits you, run away from your group** before you explode. Everyone stays out of the ground pools, and tanks drag Varrox away from old pools.

## Notable quest rewards & recorded drops

> **Loot note:** Boss drops below are what players have seen drop so far (no drop rates claimed). Quest rewards can still change — check the tooltip before choosing or rolling.

### Quest rewards

| Quest | Reward Choices |
| --- | --- |
| **Claws That Rend, Tusks That Gore** | **Great Bear Claw** (fist), **Staff of Wild Beasts**, or **Wild Malleus** (2H mace) |
| **The Twin Bears** | **Guidance of Ursoc** or **Wisdom of Ursol** (cloaks) |
| **Blackmaw Reclamation** | **Ouroboros Ring** |

### Boss & rare drops seen so far

| Source | Recorded Drops |
| --- | --- |
| **Impaan the Imprisoner** | **Robes of Dark Summons** |
| **Bonesnout the Unbroken** | **Tuskblade Halberd** |
| **Withermaw** | **Withering Grips**, **Bloodfur Bulwark** (shield) |
| **Unbound Spirit** | **Cowl of Dark Ambition** |
| **Varrox Bleakhoof** | **Bleak Eye Shoulderplates** |
| **Moontouched Wanderer** *(rare)* | **Claymore of Two Moons** (2H sword) |

## 5 mistakes that cost groups a run

1. **Zoning in without the quests** (and missing Neutral Timbermaw rep for the last ones).
2. **Pulling Bonesnout while any Legashi Ritualist is still alive.**
3. **Burning the Behemoth while Clawbert is still healing him.**
4. **Exploding inside the group on Varrox's Crimson Wrest** or standing in ground pools.
5. **Bringing no fear counter** for Withermaw, Varrox, and Blackmaw Champions.`,
    },
    {
      slug: "shapers-terrace-prep-guide",
      title: "Shaper's Terrace Prep & Crystals Guide",
      game: "wow-forever",
      summary:
        "Bring 60 Un'Goro Power Crystals (15 Blue, 15 Red, 15 Yellow, 15 Green) for all 4 Archival Panels — one player must hold all 15 of a color to click — then summon Nanaya. Entrance: north Un'Goro (~48.1, 6.1).",
      topic: "Dungeons",
      draft: false,
      updatedAt: "2026-12-13",
      author: "Wooty",
      readingTime: "3 min read",
      videoId: "cAn7RA1ir1o",
      relatedAddonSlugs: [],
      todos: [],
      ogChips: ["60 Power Crystals", "4 Panel Summons", "Un'Goro 48.1, 6.1"],
      tldr: [
        "**Crystal totals:** Gather **15 Blue, 15 Red, 15 Yellow, and 15 Green Power Crystals** around Un'Goro Crater (**60 total for the group**, not 60 per player).",
        "**One-carrier rule:** Whoever clicks an Archival Panel must hold **all 15 crystals of that color** in their own bags, or no clickable option appears.",
        "**Four panel summons:** Blue → **Snowtalon**, Red → **Cinder**, Yellow → **Bolt**, Green → **Vitrix**.",
        "**Final boss unlock:** Filling all **4 Archival Panels** lets your group summon **Nanaya** (11 total bosses in the dungeon).",
        "**Entrance:** Hill in northern Un'Goro Crater overlooking **Marshal's Refuge** (**~48.1, 6.1**); listed range **58–60**.",
      ],
      callouts: [
        {
          label: "Before You Go",
          items: [
            "Collect Power Crystals around **Un'Goro Crater** on the way up to avoid fighting extra trash inside.",
            "Assign **one designated carrier per color** and trade all **15 matching crystals** into their bags before clicking each Archival Panel.",
          ],
        },
        {
          label: "Tank & Pulls",
          items: [
            "**Snowtalon (15 Blue):** Casts **Frost Nova** — tank him away from the rest of the group.",
            "**Cinder (15 Red):** Clear the surrounding **fire elementals** before activating the panel and pulling.",
          ],
        },
        {
          label: "Ranged & Healer",
          items: [
            "**Bolt (15 Yellow):** Casts **Chain Lightning** — ranged DPS and healers spread out.",
            "**Vitrix (15 Green):** Watch for **Poison Shock** (damage lowered in the Nov 19 hotfix; level 50+ dungeon mobs deal **+10% damage** since Dec 1).",
          ],
        },
      ],
      inGameCallout: {
        label: "Party Crystal & Summon Callout (/p)",
        text: "/p Shaper's Terrace crystals (60 group total): 15 Blue=Snowtalon (tank away, Frost Nova) | 15 Red=Cinder (clear fire eles first) | 15 Yellow=Bolt (spread for Chain Lightning) | 15 Green=Vitrix (Poison Shock). Trade all 15 of a color to ONE player before clicking each Archival Panel -> all 4 unlock Nanaya!",
      },
      bodyMarkdown: `**The Shaper's Terrace** is a five-player titan dungeon in northern **Un'Goro Crater** (Blizzard's listed level range: **58–60**). Four of its bosses are summoned by loading Un'Goro **Power Crystals** into **Archival Panels** inside — and filling all four panels lets your group summon the final boss, **Nanaya**.

## Power Crystal checklist (60 total for the group)

Guides list **15 Power Crystals of each color** across the four summons (**60 crystals total for the group**, not 60 per player):

| Crystal Color | Amount | Summoned Boss | Quick Fight Tip |
| --- | --- | --- | --- |
| **Blue Power Crystal** | **15** | **Snowtalon** | Casts **Frost Nova** — tank it away from the rest of the group. |
| **Red Power Crystal** | **15** | **Cinder** | Clear the surrounding **fire elementals** before pulling. |
| **Yellow Power Crystal** | **15** | **Bolt** | Casts **Chain Lightning** — ranged DPS and healers spread out. |
| **Green Power Crystal** | **15** | **Vitrix** | **Poison Shock** damage was lowered in the Nov 19 hotfix (no exact number given). |

> **Critical Archival Panel rule:** Each summon boss has its own Archival Panel, and **whoever clicks a panel must carry all 15 crystals of that color in their own bags**. Without all 15 in one player's inventory, no clickable option appears. Trade crystals to one designated carrier per color before you click.

## Unlocking the final boss: Nanaya

Once your group has inserted **15 matching Power Crystals into all four Archival Panels** (Blue, Red, Yellow, and Green), you can summon the final boss, **Nanaya**.

## Entrance & where to gather crystals

- **Location:** On a hill in **northern Un'Goro Crater**, overlooking **Marshal's Refuge** (Warcraft Tavern lists coordinate **48.1, 6.1**).
- **Listed level range:** **58–60** *(Blizzard's official dungeon range, not a strict entry minimum)*.
- **Gathering crystals:** Pick up Power Crystals around **Un'Goro Crater** on your way to the entrance. You can also gather crystals inside the dungeon, but doing so means fighting extra trash packs.

## Recorded drops & hotfix notes

The dungeon has **11 bosses** in total (including Titanosaur, Thunderhoof, Direhorn Matriarch, King Op, the four crystal summons, and Nanaya).

- **Recorded drops so far:** **Nanaya's Control Spire** (two-hand staff) and **Legplates of Reinforced Crystal** from **Nanaya**, plus **Hammer of Thundering Hooves** from **Thunderhoof**.
- **Crystal boss loot:** Blizzard's **November 9** hotfix made **Vitrix**, **Snowtalon**, and **Cinder** drop loot and higher-level skinning materials (and fixed Cinder spawning after using the Archival Panel), though their specific item drops have not been publicly recorded yet.
- **Tuning hotfixes:** **November 19** lowered Vitrix's **Poison Shock** damage (no number specified). **December 1** increased enemy damage in level 50+ dungeons by **+10%**.

## Pre-run group checklist

1. Gather **15 Blue, 15 Red, 15 Yellow, and 15 Green Power Crystals** around Un'Goro Crater on the way in.
2. Assign one player per color so one person holds **all 15 crystals** in their bags before clicking each Archival Panel.
3. Head up the hill overlooking **Marshal's Refuge** in northern Un'Goro Crater (~48.1, 6.1).
4. Use the quick positioning rules on each summon: tank Snowtalon away, clear fire elementals before Cinder, spread out on Bolt, and watch Vitrix's Poison Shock.
5. Complete all four panels to summon **Nanaya**.

Want to see how Shaper's Terrace stacks up against all nine new dungeons? Check out [Every New WoW Forever Dungeon Side by Side](/guides/wow-forever-dungeons-overview).`,
    },
  ];

export const PUBLISHED_VIDEO_NOTES_BATCH_1: readonly PublishedVideoNoteSeed[] = [
  {
    videoId: "ibn3bfULyn4",
    game: "wow-forever",
    summary:
      "Side-by-side breakdown of all nine new WoW Forever dungeons from level 13 to 60: entrances, bosses, player-recorded drops, the four five-piece sets, and Blizzard hotfixes.",
    guideSlug: "wow-forever-dungeons-overview",
    addonSlug: undefined,
    draft: false,
    bodyMarkdown: `This video walks through every new five-player dungeon in WoW Forever in level order — from **Hall of Thanes (13–18)** up to **The Shaper's Terrace (58–60)** — covering entrances, boss counts, player-recorded loot, all four five-piece dungeon sets, and Blizzard's dungeon hotfixes.

Use the paired written guide for a second-monitor comparison table, full set-piece drop tracker, and dungeon-wide hotfix checklist.`,
  },
  {
    videoId: "okiF5Nk2yKA",
    game: "wow-forever",
    summary:
      "Full WoW Forever Hunter guide updated for the December 4 nerf: baseline changes from Classic, live post-nerf numbers, all three talent trees, pets, aspects, traps, stats, and rotation.",
    guideSlug: "wow-forever-hunter-guide",
    addonSlug: undefined,
    draft: false,
    bodyMarkdown: `This complete Hunter breakdown covers the live December 4 nerf numbers (**Trueshot Aura 90**, **Hunter's Mark 90**, **Lone Wolf 15%**, **Volley 30s CD**, **Arcane Shot ~30% less**, **Summon Hawk ~25% less**, **Strider Kick shared CD**), every baseline Classic change, Beast Mastery, Marksmanship, Survival, pets, traps, leveling, stats, and five costly mistakes.

Open the paired written guide for quick-reference cooldown tables, tree summaries, and post-video hotfix notes on a second monitor.`,
  },
  {
    videoId: "jFmMSxIntDc",
    game: "wow-forever",
    summary:
      "Quick overview of Blackmaw Hold (levels 55–60 in Azshara), paired with our full written walkthrough covering quests, Timbermaw reputation, route, all seven bosses, and recorded loot.",
    guideSlug: "blackmaw-hold-dungeon-guide",
    addonSlug: undefined,
    draft: false,
    bodyMarkdown: `This quick Short covers the essentials for **Blackmaw Hold** in Azshara (levels 55–60): the furbolg tunnel entrance, Timbermaw Hold quests, Blackmaw Champion fears, Bonesnout's four Legashi Ritualists, Varrox Bleakhoof, and Blizzard's December 4 hotfix stopping Elder Bloodmane's Purge from removing player buffs.

Read the paired written guide for the full quest table, Timbermaw rep tips, recommended clear route, all seven boss fights, and recorded loot.`,
  },
  {
    videoId: "cAn7RA1ir1o",
    game: "wow-forever",
    summary:
      "Quick Power Crystal checklist for The Shaper's Terrace in northern Un'Goro Crater: 15 crystals of each color for Snowtalon, Cinder, Bolt, and Vitrix, plus the one-carrier bag rule and Nanaya unlock.",
    guideSlug: "shapers-terrace-prep-guide",
    addonSlug: undefined,
    draft: false,
    bodyMarkdown: `This Short breaks down the exact **60 Power Crystals** your group needs for **The Shaper's Terrace** (**15 Blue** for Snowtalon, **15 Red** for Cinder, **15 Yellow** for Bolt, **15 Green** for Vitrix), the rule that one player must hold all 15 crystals of a color in their bags to activate an Archival Panel, quick boss positioning tips, and summoning **Nanaya**.

Keep the paired written guide open on a second monitor for the full crystal table, entrance details, and pre-run checklist.`,
  },
];
