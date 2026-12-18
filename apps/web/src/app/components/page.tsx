import { getPublicEntries } from "@evaui/registry/registry";
import { redirect } from "next/navigation";

/**
 * There is no gallery landing — like reactbits, the sidebar *is* the browser.
 * Hitting /components drops you straight onto the first component's full page.
 */
export default function ComponentsPage() {
  const first = getPublicEntries()[0];
  redirect(first ? `/components/${first.item.name}` : "/");
}
