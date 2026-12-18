import type { Metadata } from "next";

import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = {
  title: "Blocks",
  description: "Page sections built from evaui components. Coming soon.",
};

export default function BlocksPage() {
  return (
    <ComingSoon
      label="Blocks"
      description="Page sections built from evaui components are on their way. Until then, every component is ready to copy."
    />
  );
}
