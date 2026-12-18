import { getEntryByName, getPublicEntries } from "@evaui/registry/registry";
import { redirect } from "next/navigation";

/** The component /components opens on: a full-stage piece that shows the library at its best. */
const DEFAULT_COMPONENT = "aurora-background";

/**
 * There is no gallery landing — like reactbits, the sidebar *is* the browser.
 * Hitting /components drops you straight onto a component's full page.
 */
export default function ComponentsPage() {
  const preferred = getEntryByName(DEFAULT_COMPONENT);
  const entry = preferred && !preferred.hidden ? preferred : getPublicEntries()[0];
  redirect(entry ? `/components/${entry.item.name}` : "/");
}
