import { getPublicEntries } from "@evaui/registry/registry";

export interface DocsNavItem {
  title: string;
  href: string;
  label?: string;
}

export interface DocsNavSection {
  title: string;
  items: DocsNavItem[];
}

/**
 * The docs sidebar. In the standalone docs app, routes live at the root
 * (`/installation`, `/components/button`, …). Prose sections are static; the
 * Components section is derived from the registry manifest so it can't drift.
 */
export function getDocsNav(): DocsNavSection[] {
  const components = getPublicEntries().map((entry) => ({
    title: entry.item.title ?? entry.item.name,
    href: `/components/${entry.item.name}`,
  }));

  return [
    {
      title: "Getting Started",
      items: [
        { title: "Introduction", href: "/" },
        { title: "Installation", href: "/installation" },
        { title: "Theming", href: "/theming" },
        { title: "CLI", href: "/cli" },
        { title: "FAQ", href: "/faq" },
      ],
    },
    {
      title: "Components",
      items: components,
    },
  ];
}

/** Flattened, ordered list of doc links — used for prev/next paging. */
export function getFlatDocsNav(): DocsNavItem[] {
  return getDocsNav().flatMap((section) => section.items);
}
