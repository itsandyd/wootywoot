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

export const SITE_ALTERNATE_TYPES = {
  "application/rss+xml": `${siteConfig.brand.url}/rss.xml`,
} as const;

export const DISALLOWED_ROBOTS_PATHS = [
  "/sign-in",
  "/sign-up",
  "/account",
  "/admin",
] as const;

export const NOINDEX_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  nocache: true,
};

export function buildAlternates(
  canonical: string,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical,
    types: SITE_ALTERNATE_TYPES,
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildHomeJsonLd() {
  const baseUrl = siteConfig.brand.url;
  const organizationId = `${baseUrl}/#organization`;
  const websiteId = `${baseUrl}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: "WootyWoot",
        alternateName: siteConfig.brand.displayName,
        url: baseUrl,
        description: siteConfig.brand.description,
        logo: `${baseUrl}/opengraph-image`,
        sameAs: [
          siteConfig.videosSection.channelUrl,
          siteConfig.community.githubRepoUrl,
          siteConfig.community.discordInviteUrl,
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: "WootyWoot",
        alternateName: siteConfig.brand.displayName,
        url: baseUrl,
        description: siteConfig.brand.description,
        publisher: {
          "@id": organizationId,
        },
      },
    ],
  };
}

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
    types: SITE_ALTERNATE_TYPES,
  },
};

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]) {
  const baseUrl = siteConfig.brand.url;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => {
      const resolved = new URL(item.path, baseUrl).toString();
      const url = item.path === "/" ? resolved : resolved.replace(/\/$/, "");
      return {
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: url,
      };
    }),
  };
}

export function buildGuideOgImage(slug: string, title: string) {
  return {
    url: `/guides/${slug}/opengraph-image`,
    width: OG_IMAGE_SIZE.width,
    height: OG_IMAGE_SIZE.height,
    alt: `${title} — ${siteConfig.brand.displayName}`,
    type: OG_IMAGE_CONTENT_TYPE,
  };
}

export function buildAddonOgImage(slug: string, title: string) {
  return {
    url: `/addons/${slug}/opengraph-image`,
    width: OG_IMAGE_SIZE.width,
    height: OG_IMAGE_SIZE.height,
    alt: `${title} — ${siteConfig.brand.displayName}`,
    type: OG_IMAGE_CONTENT_TYPE,
  };
}

export function buildAddonMetadata(params: {
  slug: string;
  title: string;
  description: string;
}): Metadata {
  const path = `/addons/${params.slug}`;
  const ogImage = buildAddonOgImage(params.slug, params.title);
  return {
    title: params.title,
    description: params.description,
    alternates: buildAlternates(path),
    openGraph: {
      type: "website",
      siteName: siteConfig.brand.displayName,
      title: params.title,
      description: params.description,
      url: path,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [ogImage],
    },
  };
}

export function buildGuideMetadata(params: {
  slug: string;
  title: string;
  description: string;
  updatedAt?: string;
}): Metadata {
  const path = `/guides/${params.slug}`;
  const ogImage = buildGuideOgImage(params.slug, params.title);
  return {
    title: params.title,
    description: params.description,
    alternates: buildAlternates(path),
    openGraph: {
      type: "article",
      siteName: siteConfig.brand.displayName,
      title: params.title,
      description: params.description,
      url: path,
      images: [ogImage],
      ...(params.updatedAt ? { modifiedTime: params.updatedAt } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [ogImage],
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
  const path = `/videos/${params.slug}`;
  return {
    title: params.seoTitle,
    description: params.description,
    alternates: buildAlternates(path),
    openGraph: {
      type: "video.other",
      siteName: siteConfig.brand.displayName,
      title: params.cleanTitle,
      description: params.description,
      url: path,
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
