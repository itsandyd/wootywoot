export const PUBLISHED_BUILD_ADDONS_GUIDE = {
  slug: "how-we-build-our-addons",
  title: "How we build our add-ons",
  game: "wow-forever",
  summary:
    "Build WoW add-ons with an AI agent safely: unzip the 12-file agent-pack.zip, keep Obsidian memory (journal, decisions, lessons), run offline LuaJIT tests (5,000+ checks in Wooty Portals), get a second-model review, and ship only on your go.",
  topic: "Add-ons",
  draft: false,
  updatedAt: "2026-12-16",
  author: "Wooty",
  readingTime: "5 min read",
  videoId: undefined as string | undefined,
  relatedAddonSlugs: ["wooty-portals"],
  todos: [] as string[],
  ogChips: ["12-File Agent Pack", "Offline LuaJIT Tests", "2nd-Model Review"],
  tldr: [
    "**Starter pack:** Unzip **agent-pack.zip** (12 real files from Wooty Portals 2.3.1) into a separate work folder and tell your agent to read **AGENTS.md** first.",
    "**Project memory:** Keep plain Markdown notes in **Obsidian** — daily **journal/YYYY-MM-DD.md**, **decisions.md**, and **lessons.md** — so fresh sessions never repeat bugs.",
    "**Offline LuaJIT tests:** Write a failing test first, then run your full suite in a second with **LuaJIT** (**5,000+ checks** in Wooty Portals).",
    "**Review & release gate:** Run a **second-model review** on the diff, build zips via script, test in-game, and release **only when you say go**.",
  ],
  callouts: [
    {
      label: "Setup",
      items: [
        "Keep your work folder separate from **Interface/AddOns** so test builds never overwrite working copies unbacked.",
        "Unzip **agent-pack.zip** and point your agent at **AGENTS.md**, **rules.md**, and **PLAYBOOK.md**.",
      ],
    },
    {
      label: "Daily Loop",
      items: [
        "Request **one change per git branch** so bad ideas can be dropped cleanly.",
        "Write a **reproduction test that fails on the old code**, then run all **LuaJIT** tests before every commit.",
      ],
    },
    {
      label: "Before Release",
      items: [
        "Send the raw diff to a **different AI model** for an independent review.",
        "Build the zip with **tools/build_release.py** (checks every Lua file and blocks personal paths), verify the version in-game, then publish only after your go.",
      ],
    },
  ],
  inGameCallout: {
    label: "Offline LuaJIT Test Command",
    text: 'for f in tests/*_test.lua; do luajit "$f"; done',
  },
  bodyMarkdown: `Wooty Portals is 100% vibe coded, and Wooty Enchanting, which is nearly ready for release, was built the same way. We describe what we want, and an AI agent writes the Lua. That works because of a few simple habits: shared notes, git, tests, a second opinion and a careful release. Here's how to do the same for your first add-on.

## 1. Set up your agent with the pack

Download the [agent pack](/downloads/agent-pack.zip) and unzip it into your add-on's folder. Tell your coding agent to read \`AGENTS.md\` first. The pack covers how a change moves from idea to release, how to test without the game, and the rules your agent must never break. The most important rule: nothing is released until you say so.

Keep your work folder separate from the game's \`Interface/AddOns\` folder. Your agent works in the work folder. A build only goes into the game when you want to test it, and the agent backs up the old copy first.

## 2. Keep project memory in an Obsidian vault

AI chats reset or get summarized, so a fresh session can forget past bugs, undo your choices, or repeat mistakes.

We solve that by keeping project notes in an [Obsidian](https://obsidian.md) vault. A vault is just a plain folder of Markdown files: you can browse and edit it in Obsidian, and any coding agent can read or append to the files directly, with no special plugins needed. Three notes cover almost everything:

- **Daily journal (\`journal/YYYY-MM-DD.md\`):** an append-only log of what changed, what broke, what was tested in game, and what's waiting.
- **Decisions (\`decisions.md\`):** records your product and UX calls so a later agent doesn't quietly reverse them.
- **Lessons (\`lessons.md\`):** turns real bugs and slips into permanent checks every agent reads *before* writing code.

In \`agent-pack.zip\`, \`AGENTS.md\`, \`rules.md\`, and \`PLAYBOOK.md\` cover our working rules, journaling habits, and lessons — telling your agent to read them first and append a dated journal entry after each task.

## 3. One change per branch

Ask for one thing at a time, like "show a button on the minimap" or "fix the error when I log in". The agent makes a new git branch for each change. If an idea doesn't work out, you delete the branch, and your add-on is exactly as it was.

## 4. Write a test that fails on the old code

Before the agent fixes a bug, it writes a test that shows the bug. Then it runs that test against the old code to prove it fails. A test that passes on the old code isn't testing the bug.

For example, in Wooty Portals 2.2.2, the trade-lockup fix came with a test that failed on 2.2.1 and passes on 2.2.2.

## 5. Run the offline tests

You can't run World of Warcraft in a test tool, but you can fake the parts your add-on uses. The pack shows your agent how to build a small pretend game client in plain Lua, with chat, a party, timers, clicks and combat. Your real add-on files load into it. Tests run in a second with [LuaJIT](https://luajit.org):

\`\`\`sh
for f in tests/*_test.lua; do luajit "$f"; done
\`\`\`

Every test runs before every commit. The suite grows with the add-on: Wooty Portals now has more than 5,000 checks.

## 6. Get a second-model review

When the change is done, have a different AI model review it. Give the reviewer the change itself, not the first agent's explanation of why it's right. A second model catches what the first one talked itself into. The agent fixes every finding, each with its own test, and sends the fixes back for another look if there were several.

## 7. Make a test build

The agent builds a zip with a script, never by hand. The script packs only the files the add-on needs, checks every Lua file, and refuses to build if anything personal slipped in, like your character's name or a file path from your computer.

Then you try it in the game. Check the add-on's version first, so you know the new build is the one that loaded. Tell the agent what you saw, and if there was an error, paste it in. The game always has the final word: if it disagrees with the tests, the tests get fixed too.

## 8. Release only when you say go

Your agent reports what changed, the test results and the review results, then waits. Nothing goes out until you say yes to that exact version. If the agent changes anything after your yes, it asks again.

## 9. Publish to CurseForge and a public repo

After your go, the agent:

1. Bumps the version and writes a short changelog in plain words.
2. Builds the release zip.
3. Uploads it to CurseForge for the game versions you actually tested.
4. Checks the public page shows the new version.
5. Pushes the release to a public GitHub repo.

Give the public repo a GitHub Actions package check. On every push and pull request it installs LuaJIT, compiles every Lua file and builds the zip from your \`.toc\`. That way, anyone who sends you a fix gets the same checks you do. The pack includes a ready-made workflow file.

## That's it

You don't need to read every line your agent writes. You need a process that makes a wrong change hard to ship, and you stay the one who says go.

You can see our setup in the public [Wooty Portals repo](https://github.com/itsandyd/wooty-portals).`,
};
