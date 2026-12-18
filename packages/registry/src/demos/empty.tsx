"use client";

import {
  ArrowUpRight01Icon,
  Folder01Icon,
  PlusSignIcon,
  Search01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";

import type { DemoMap } from "./types";

function EmptyDemo() {
  return (
    <Empty className="w-full max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={Folder01Icon} strokeWidth={2} aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle asChild>
          <h2>No projects yet</h2>
        </EmptyTitle>
        <EmptyDescription>
          Projects keep your components, themes, and registry settings together. Create your first
          one, or bring in an existing repository.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap justify-center gap-2">
          <Button>
            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden="true" />
            Create project
          </Button>
          <Button variant="outline">Import repository</Button>
        </div>
        <Button variant="link" size="sm" asChild className="text-muted-foreground">
          <a href="#projects-guide">
            Read the projects guide
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} aria-hidden="true" />
          </a>
        </Button>
      </EmptyContent>
    </Empty>
  );
}

const components = [
  "Aspect Ratio",
  "Avatar",
  "Card",
  "Carousel",
  "Empty",
  "Kbd",
  "Table",
  "Timeline",
];

function EmptySearchDemo() {
  const [query, setQuery] = React.useState("data grid");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const term = query.trim().toLowerCase();
  const results = components.filter((name) => name.toLowerCase().includes(term));

  const clearSearch = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          strokeWidth={2}
          aria-hidden="true"
          className="-translate-y-1/2 pointer-events-none absolute start-3 top-1/2 size-4 text-muted-foreground"
        />
        <Input
          ref={inputRef}
          id="empty-demo-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search components"
          aria-label="Search components"
          className="ps-9"
        />
      </div>
      <p role="status" className="sr-only">
        {results.length === 0 ? "No results" : `${results.length} results`}
      </p>
      <div className="flex min-h-64 flex-col rounded-lg border">
        {results.length > 0 ? (
          <ul className="p-1 text-sm">
            {results.map((name) => (
              <li key={name} className="rounded-sm px-2 py-1.5">
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <Empty className="p-6 @2xl:p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HugeiconsIcon icon={Search01Icon} strokeWidth={2} aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="max-w-full truncate">
                No results for “{query.trim()}”
              </EmptyTitle>
              <EmptyDescription>
                Check the spelling, or try a broader term such as “table”.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" size="sm" onClick={clearSearch}>
                Clear search
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </div>
  );
}

function EmptyCardDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Team members</CardTitle>
        <CardDescription>People with access to this workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <Empty className="border p-6 @2xl:p-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-base">It is just you so far</EmptyTitle>
            <EmptyDescription>
              Invite teammates to review components and publish to the registry together.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm">
              <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden="true" />
              Invite teammates
            </Button>
          </EmptyContent>
        </Empty>
      </CardContent>
    </Card>
  );
}

const demos: DemoMap = {
  empty: EmptyDemo,
  "empty-search": EmptySearchDemo,
  "empty-card": EmptyCardDemo,
};

export default demos;
