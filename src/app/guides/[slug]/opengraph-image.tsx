import { getGuideDataBySlug, getSiteData } from "@/lib/data";
import { getGameName } from "@/lib/games";
import {
  createGuideOgImageResponse,
  createOgHeroImageResponse,
  deriveGuideOgChips,
  OG_IMAGE_ALT,
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
} from "@/lib/og-card";

export const alt = OG_IMAGE_ALT;
export const size = {
  width: OG_IMAGE_SIZE.width,
  height: OG_IMAGE_SIZE.height,
};
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const revalidate = 300;

export default async function GuideOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [siteData, guide] = await Promise.all([
    getSiteData(),
    getGuideDataBySlug(slug),
  ]);

  if (!guide) {
    return createOgHeroImageResponse();
  }

  const fm = guide.frontmatter;
  const gameName = getGameName(fm.game, siteData.gamesCtx);

  return createGuideOgImageResponse({
    title: fm.title,
    gameName,
    topic: fm.topic,
    summary: fm.summary,
    chips: deriveGuideOgChips(fm),
    readingTime: fm.readingTime,
  });
}
