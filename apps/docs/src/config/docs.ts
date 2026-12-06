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
 * (`/installation`, `/theming`, …). The component catalog is not part of the
 * docs: it lives on the main site under `/components`.
 */
export function getDocsNav(): DocsNavSection[] {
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
  ];
}

/** Flattened, ordered list of doc links — used for prev/next paging. */
export function getFlatDocsNav(): DocsNavItem[] {
  return getDocsNav().flatMap((section) => section.items);
}
