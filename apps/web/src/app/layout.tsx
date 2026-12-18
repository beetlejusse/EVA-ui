import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { Providers } from "@/components/providers";
import { SiteChrome } from "@/components/site/site-chrome";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { siteConfig } from "@/config/site";
import { searchIndex } from "@/lib/search-index";

import "./globals.css";

// UI + body + navigation face.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
// Display face. The optical-size axis lets large headings pick up the tighter
// display cut automatically while small titles stay open and legible.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: [
      { url: "/icon-light.png", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark.png", type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: "/icon-light.png",
  },
  keywords: [
    "shadcn",
    "registry",
    "react",
    "components",
    "tailwind",
    "ui library",
    "copy paste components",
    "radix",
  ],
  authors: [{ name: "evaui" }],
  creator: "evaui",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    site: "@vishaaltwts",
    creator: "@vishaaltwts",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "oklch(1 0 0)" },
    { media: "(prefers-color-scheme: dark)", color: "oklch(0.155 0.008 292)" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      // Lets Next switch off `scroll-behavior: smooth` (globals.css) for the
      // jump to the top on route changes, so only in-page links glide.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${bricolage.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <Providers>
          <SiteChrome
            header={<SiteHeader componentCount={searchIndex.components.length} />}
            footer={<SiteFooter />}
            searchIndex={searchIndex}
          >
            {children}
          </SiteChrome>
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}