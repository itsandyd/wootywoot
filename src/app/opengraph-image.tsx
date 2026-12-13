import {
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

export default async function OpenGraphImage() {
  return createOgHeroImageResponse();
}
