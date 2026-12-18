import { ArrowUpRight } from "@/components/icons";
import Link from "next/link";

import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { FooterSurface, FooterWordmark } from "@/components/site/footer-effects";
import { Logo } from "@/components/site/logo";
import { docsHref, docsIsExternal, siteConfig } from "@/config/site";

const columns = [
  {
    title: "Explore",
    links: [
      { title: "Components", href: "/components", external: false },
      { title: "Themes", href: "/themes", external: false },
      { title: "Documentation", href: docsHref(), external: docsIsExternal },
    ],
  },
  {
    title: "Docs",
    links: [
      {
        title: "Installation",
        href: docsHref("/installation"),
        external: docsIsExternal,
      },
      {
        title: "Theming",
        href: docsHref("/theming"),
        external: docsIsExternal,
      },
      { title: "CLI", href: docsHref("/cli"), external: docsIsExternal },
      { title: "FAQ", href: docsHref("/faq"), external: docsIsExternal },
    ],
  },
  {
    title: "Connect",
    links: [
      { title: "GitHub", href: siteConfig.links.github, external: true },
      { title: "Twitter", href: siteConfig.links.twitter, external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative w-full px-2 pb-2 sm:px-3 sm:pb-3">
      <FooterSurface className="rounded-[2rem] border border-border bg-card px-6 pt-14 sm:px-10 md:px-14 md:pt-20">
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-col gap-12 pb-12 lg:flex-row lg:items-start lg:justify-between lg:gap-24 lg:pb-14">
            <div className="max-w-xl">
              <Reveal>
                <Link href="/" aria-label={`${siteConfig.name} home`} className="inline-block">
                  <Logo className="text-3xl sm:text-4xl" />
                </Link>
              </Reveal>
              <SplitHeading
                as="h2"
                className="mt-6 text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl"
                segments={[
                  { text: "Copy-paste UI you own." },
                  { break: true },
                  { text: "No package, no lock-in.", accent: true },
                ]}
              />
              <Reveal delay={0.15}>
                <Link
                  href={docsHref("/installation")}
                  className="group/cta relative mt-8 inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-foreground px-7 py-3.5 text-base font-semibold text-background transition-colors duration-300 hover:text-brand-foreground"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-bottom scale-y-0 rounded-full bg-brand transition-transform duration-300 ease-out group-hover/cta:scale-y-100"
                  />
                  <span className="relative">Get started</span>
                  <ArrowUpRight
                    size={18}
                    className="relative transition-transform duration-300 ease-out group-hover/cta:rotate-45"
                  />
                </Link>
              </Reveal>
            </div>

            <RevealGroup
              stagger={0.1}
              className="grid grid-cols-2 gap-x-12 gap-y-10 sm:grid-cols-3 sm:gap-x-20 lg:pt-2"
            >
              {columns.map((col) => (
                <div key={col.title}>
                  <h4 className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-foreground/70">
                    {col.title}
                  </h4>
                  <ul className="space-y-3.5">
                    {col.links.map((link) => (
                      <li key={link.title}>
                        <Link
                          href={link.href}
                          {...("external" in link && link.external
                            ? { target: "_blank", rel: "noreferrer" }
                            : {})}
                          className="group/link relative inline-block text-base font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground focus-visible:text-foreground sm:text-lg"
                        >
                          {link.title}
                          <span
                            aria-hidden
                            className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-brand transition-transform duration-300 ease-out group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </RevealGroup>
          </div>
        </div>

        <FooterWordmark className="relative z-0 -mx-6 sm:-mx-10 md:-mx-14" />
      </FooterSurface>
    </footer>
  );
}
