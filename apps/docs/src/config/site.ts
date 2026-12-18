export const siteConfig = {
  name: "EvaUI",
  shortName: "EvaUI Docs",
  description: "Documentation for EvaUI — the copy-paste UI library on the shadcn registry.",
  /** This docs site's own origin (metadata / OG absolute URLs). */
  url: process.env.NEXT_PUBLIC_DOCS_URL ?? "https://docs.evaui.tech",
  /** The marketing/home site — the docs header links back here. */
  siteOrigin: process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "http://localhost:3000",
  /** Social share preview (public/landing.png, 1200×630). */
  ogImage: "/landing.png",
  /** Registry namespace — a stable technical identifier. */
  namespace: "@evaui",
  links: {
    github: process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/beetlejusse/EVA-ui",
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** Absolute URL on the docs origin (metadata / OG). */
export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Absolute URL back on the marketing site (e.g. the components gallery). */
export function siteUrl(path = ""): string {
  const base = siteConfig.siteOrigin.replace(/\/$/, "");
  return `${base}${path.startsWith("/") || path === "" ? path : `/${path}`}`;
}
