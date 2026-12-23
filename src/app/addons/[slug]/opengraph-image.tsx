import { getAddonDataBySlug, getSiteData } from "@/lib/data";
import { getGameName } from "@/lib/games";
import {
  createAddonOgImageResponse,
  createOgHeroImageResponse,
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

export default async function AddonOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [siteData, addonDoc] = await Promise.all([
    getSiteData(),
    getAddonDataBySlug(slug),
  ]);

  if (!addonDoc) {
    return createOgHeroImageResponse();
  }

  const addon = addonDoc.frontmatter;
  const gameName = getGameName(addon.game, siteData.gamesCtx);

  return createAddonOgImageResponse({
    name: addon.name,
    gameName,
    tagline: addon.tagline,
    status: addon.status,
    official: addon.official,
    logo: addon.logo,
    theme: addon.theme,
    version: addon.version,
    gameVersion: addon.gameVersion,
    license: addon.license,
    curseForgeId: addon.curseForgeId,
    author: addon.author,
  });
}
