export const VALID_GUIDE_TOPICS = [
  "Add-ons",
  "Dungeons",
  "Raids",
  "Patches",
  "Classes",
  "Leveling",
  "PvP",
] as const;

export type GuideTopic = (typeof VALID_GUIDE_TOPICS)[number];

export function isValidGuideTopic(topic: unknown): topic is GuideTopic {
  return (
    typeof topic === "string" &&
    (VALID_GUIDE_TOPICS as readonly string[]).includes(topic)
  );
}

export function normalizeGuideTopic(topic: unknown): GuideTopic {
  return isValidGuideTopic(topic) ? topic : "Add-ons";
}

export interface GuideCalloutGroup {
  label: string;
  items: string[];
}

export interface GuideInGameCallout {
  label?: string;
  text: string;
}

export interface GuideVideoChapter {
  timestamp: string;
  seconds: number;
  label: string;
}

export interface GuideSectionLink {
  id: string;
  title: string;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
