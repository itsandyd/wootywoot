export interface GuideDownloadPack {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  filename: string;
  buttonLabel: string;
  files: readonly string[];
}

export const GUIDE_DOWNLOAD_PACKS: Readonly<Record<string, GuideDownloadPack>> =
  {
    "how-we-build-our-addons": {
      eyebrow: "Agent Pack · ZIP Download",
      title: "Grab the Agent Pack",
      description:
        "The real files we use to build Wooty Portals (from the 2.3.1 release, scrubbed for public use) — rules, playbook, release checklist, offline LuaJIT fake WoW client and tests, release zip builder, and GitHub Actions check. Unzip agent-pack.zip and point your coding agent at AGENTS.md.",
      href: "/downloads/agent-pack.zip",
      filename: "agent-pack.zip",
      buttonLabel: "Download agent-pack.zip",
      files: [
        "AGENTS.md",
        "rules.md",
        "PLAYBOOK.md",
        "RELEASING.md",
        "README.md",
        "tests/world.lua",
        "tests/minimap_test.lua",
        "tests/whomenu_test.lua",
        "tests/trade_lockup_test.lua",
        "tools/build_release.py",
        ".github/package_check.py",
        ".github/workflows/package-check.yml",
      ],
    },
  };

export function getGuideDownloadPack(slug: string): GuideDownloadPack | null {
  return GUIDE_DOWNLOAD_PACKS[slug] ?? null;
}
