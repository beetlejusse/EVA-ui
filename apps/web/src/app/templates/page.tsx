import type { Metadata } from "next";

import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = {
  title: "Templates",
  description: "Whole pages built from evaui components. Coming soon.",
};

export default function TemplatesPage() {
  return (
    <ComingSoon
      label="Templates"
      description="Whole pages built from evaui components are on their way. Until then, every component is ready to copy."
    />
  );
}
