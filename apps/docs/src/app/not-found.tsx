import { Button } from "@evaui/registry";
import type { Metadata } from "next";
import Link from "next/link";

import { siteUrl } from "@/config/site";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm font-semibold text-primary">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted-foreground">
        That doc doesn't exist. Try the introduction or head back to the site.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/">Documentation home</Link>
        </Button>
        <Button variant="outline" asChild>
          <a href={siteUrl("/")}>Back to site</a>
        </Button>
      </div>
    </div>
  );
}
