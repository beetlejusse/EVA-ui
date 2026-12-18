import {
  type RegistryEntry,
  getBlockEntries,
  getPublicEntries,
  getTemplateEntries,
} from "@evaui/registry/registry";

/** What the site needs to list, link to, and search a registry entry. */
export interface SearchEntry {
  name: string;
  title: string;
  description: string;
  category: string;
  href: string;
}

export interface SearchIndex {
  components: SearchEntry[];
  blocks: SearchEntry[];
  templates: SearchEntry[];
}

const toSearchEntry =
  (href: (name: string) => string) =>
  ({ item, category }: RegistryEntry): SearchEntry => ({
    name: item.name,
    title: item.title ?? item.name,
    description: item.description ?? "",
    category,
    href: href(item.name),
  });

/**
 * The searchable slice of the registry. Built on the server and passed to the
 * client as plain data, so the manifest itself (with every prop table and code
 * sample) never ships in a browser bundle.
 */
export const searchIndex: SearchIndex = {
  components: getPublicEntries().map(toSearchEntry((name) => `/components/${name}`)),
  blocks: getBlockEntries().map(toSearchEntry((name) => `/blocks#${name}`)),
  templates: getTemplateEntries().map(toSearchEntry((name) => `/templates/${name}`)),
};
