import type { Metadata } from "next";
import { Fredoka, Inter } from "next/font/google";
import { siteConfig } from "@/site.config";
import { Providers } from "@/components/Providers";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.brand.url),
  title: {
    default: `${siteConfig.brand.displayName} — Videos, Guides & Tools for the Games We Play`,
    template: `%s | ${siteConfig.brand.displayName}`,
  },
  description: siteConfig.brand.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.brand.displayName,
    title: `${siteConfig.brand.displayName} — Videos, Guides & Tools for the Games We Play`,
    description: siteConfig.brand.description,
    url: siteConfig.brand.url,
  },
  alternates: {
    types: {
      "application/rss+xml": `${siteConfig.brand.url}/rss.xml`,
    },
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("wooty-theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;}else{document.documentElement.dataset.theme="dark";}}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${fredoka.variable} ${inter.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
