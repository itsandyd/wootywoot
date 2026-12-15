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
        "Unzip agent-pack.zip into your add-on folder and point your AI coding agent at AGENTS.md first — includes Obsidian project memory templates.",
      href: "/downloads/agent-pack.zip",
      filename: "agent-pack.zip",
      buttonLabel: "Download agent-pack.zip",
      files: [
        "AGENTS.md",
        "memory.md",
        "workflow.md",
        "testing.md",
        "release.md",
        "rules.md",
      ],
    },
  };

export function getGuideDownloadPack(slug: string): GuideDownloadPack | null {
  return GUIDE_DOWNLOAD_PACKS[slug] ?? null;
}
