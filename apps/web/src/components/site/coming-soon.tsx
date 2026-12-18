import Link from "next/link";

import { PageIntro } from "@/components/site/page-intro";
import { Button } from "@/components/ui/button";
import { DotGrid } from "@/components/ui/dot-grid";

interface ComingSoonProps {
  /** Name of the section, shown above the title. */
  label: string;
  description: string;
}

/** Stands in for a section of the site that has not opened yet. */
export function ComingSoon({ label, description }: ComingSoonProps) {
  return (
    <div className="relative isolate flex min-h-[calc(100dvh-5rem)] flex-col justify-center overflow-hidden">
      <DotGrid className="[mask-image:linear-gradient(to_right,transparent_35%,black_85%)]" />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <PageIntro label={label} title="Coming soon" description={description}>
          <Button asChild variant="outline" size="lg">
            <Link href="/components">Browse components</Link>
          </Button>
        </PageIntro>
      </div>
    </div>
  );
}
