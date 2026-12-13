import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/site.config";
import { OG_THEME_COLOR } from "@/lib/og-card";

export const DEFAULT_SITE_TITLE = `${siteConfig.brand.displayName} — Videos, Guides & Tools for the Games We Play`;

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
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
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
      ...(params.updatedAt ? { modifiedTime: params.updatedAt } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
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
