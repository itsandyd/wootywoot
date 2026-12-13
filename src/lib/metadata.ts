import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/site.config";
import {
  OG_IMAGE_ALT,
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  OG_THEME_COLOR,
} from "@/lib/og-card";

export const DEFAULT_SITE_TITLE = `${siteConfig.brand.displayName} — Videos, Guides & Tools for the Games We Play`;

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: OG_IMAGE_SIZE.width,
  height: OG_IMAGE_SIZE.height,
  alt: OG_IMAGE_ALT,
  type: OG_IMAGE_CONTENT_TYPE,
} as const;

export const DEFAULT_TWITTER_IMAGE = {
  url: "/twitter-image",
  width: OG_IMAGE_SIZE.width,
  height: OG_IMAGE_SIZE.height,
  alt: OG_IMAGE_ALT,
  type: OG_IMAGE_CONTENT_TYPE,
} as const;

export const siteViewport: Viewport = {
  themeColor: OG_THEME_COLOR,
};

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteConfig.brand.url),
  title: {
    default: DEFAULT_SITE_TITLE,
    template: `%s | ${siteConfig.brand.displayName}`,
  },
  description: siteConfig.brand.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.brand.displayName,
    title: DEFAULT_SITE_TITLE,
    description: siteConfig.brand.description,
    url: siteConfig.brand.url,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_SITE_TITLE,
    description: siteConfig.brand.description,
  },
  alternates: {
    types: {
      "application/rss+xml": `${siteConfig.brand.url}/rss.xml`,
    },
  },
};

export function buildAddonMetadata(params: {
  slug: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title: params.title,
    description: params.description,
    openGraph: {
      type: "website",
      siteName: siteConfig.brand.displayName,
      title: params.title,
      description: params.description,
      url: `/addons/${params.slug}`,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [DEFAULT_TWITTER_IMAGE],
    },
  };
}

export function buildGuideMetadata(params: {
  slug: string;
  title: string;
  description: string;
  updatedAt?: string;
}): Metadata {
  return {
    title: params.title,
    description: params.description,
    openGraph: {
      type: "article",
      siteName: siteConfig.brand.displayName,
      title: params.title,
      description: params.description,
      url: `/guides/${params.slug}`,
      images: [DEFAULT_OG_IMAGE],
      ...(params.updatedAt ? { modifiedTime: params.updatedAt } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [DEFAULT_TWITTER_IMAGE],
    },
  };
}

export function buildVideoMetadata(params: {
  slug: string;
  seoTitle: string;
  cleanTitle: string;
  description: string;
  thumbnailUrl: string;
}): Metadata {
  return {
    title: params.seoTitle,
    description: params.description,
    openGraph: {
      type: "video.other",
      siteName: siteConfig.brand.displayName,
      title: params.cleanTitle,
      description: params.description,
      url: `/videos/${params.slug}`,
      images: [{ url: params.thumbnailUrl, alt: params.cleanTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: params.cleanTitle,
      description: params.description,
      images: [params.thumbnailUrl],
    },
  };
}
