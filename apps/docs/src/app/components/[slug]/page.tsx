import { permanentRedirect } from "next/navigation";

import { siteUrl } from "@/config/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Component pages live on the main site. This route only exists so links to
 * the docs' old `/components/<name>` URLs keep working.
 */
export default async function ComponentRedirect({ params }: PageProps) {
  const { slug } = await params;
  permanentRedirect(siteUrl(`/components/${encodeURIComponent(slug)}`));
}
