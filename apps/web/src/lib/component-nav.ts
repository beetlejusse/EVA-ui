import type { ComponentNavGroup } from "@/components/registry/component-nav";
import { getPublicEntries } from "@evaui/registry/registry";

export function buildNavGroups(): ComponentNavGroup[] {
  const byCategory = new Map<string, ComponentNavGroup["items"]>();
  for (const entry of getPublicEntries()) {
    const list = byCategory.get(entry.category) ?? [];
    list.push({
      name: entry.item.name,
      title: entry.item.title ?? entry.item.name,
      isNew: entry.isNew,
    });
    byCategory.set(entry.category, list);
  }
  return [...byCategory.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, items]) => ({ category, items }));
}
