import { siteConfig } from "@/site.config";
import { getAddonsData, getGuidesData } from "@/lib/data";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const base = siteConfig.brand.url;
  const [guides, allAddons] = await Promise.all([
    getGuidesData(),
    getAddonsData(),
  ]);
  const addons = allAddons.filter((a) => a.frontmatter.status === "released");

  const items = [
    ...addons.map((a) => ({
      title: `${a.frontmatter.name}${a.frontmatter.version ? ` v${a.frontmatter.version}` : ""}`,
      link: `${base}/addons/${a.frontmatter.slug}`,
      description: a.frontmatter.tagline,
      pubDate: a.frontmatter.releaseDate
        ? new Date(a.frontmatter.releaseDate).toUTCString()
        : new Date().toUTCString(),
    })),
    ...guides.map((g) => ({
      title: g.frontmatter.title,
      link: `${base}/guides/${g.frontmatter.slug}`,
      description: g.frontmatter.summary,
      pubDate: new Date(g.frontmatter.updatedAt).toUTCString(),
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(siteConfig.brand.displayName)}</title>
    <link>${escapeXml(base)}</link>
    <description>${escapeXml(siteConfig.brand.description)}</description>
    ${items
      .map(
        (item) => `<item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid>${escapeXml(item.link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <pubDate>${escapeXml(item.pubDate)}</pubDate>
    </item>`,
      )
      .join("\n    ")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
