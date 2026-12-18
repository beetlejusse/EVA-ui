"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";

import type { DemoMap } from "./types";

/** A tiny inline portrait, so the image demo needs no network request. */
const portrait = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#6d5bd0"/><circle cx="32" cy="25" r="11" fill="#f3efff"/><path d="M10 64c2-15 11-22 22-22s20 7 22 22z" fill="#f3efff"/></svg>'
)}`;

function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Avatar>
        <AvatarImage src={portrait} alt="Ada Lovelace" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar role="img" aria-label="Grace Hopper">
        <AvatarFallback>GH</AvatarFallback>
      </Avatar>
      <div className="flex items-center gap-3">
        <Avatar size="lg" aria-hidden="true">
          <AvatarFallback>KJ</AvatarFallback>
        </Avatar>
        <div className="text-sm">
          <p className="font-medium leading-tight">Katherine Johnson</p>
          <p className="text-muted-foreground">katherine@evaui.dev</p>
        </div>
      </div>
    </div>
  );
}

function AvatarSizesDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      <Avatar size="sm" role="img" aria-label="Ada Lovelace">
        <AvatarImage src={portrait} alt="" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar role="img" aria-label="Ada Lovelace">
        <AvatarImage src={portrait} alt="" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar size="lg" role="img" aria-label="Ada Lovelace">
        <AvatarImage src={portrait} alt="" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar className="size-14 text-lg" role="img" aria-label="Ada Lovelace">
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar size="lg" className="rounded-lg" role="img" aria-label="evaui">
        <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">
          ev
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

const team = [
  { name: "Ada Lovelace", initials: "AL" },
  { name: "Grace Hopper", initials: "GH" },
  { name: "Katherine Johnson", initials: "KJ" },
  { name: "Margaret Hamilton", initials: "MH" },
  { name: "Hedy Lamarr", initials: "HL" },
  { name: "Radia Perlman", initials: "RP" },
];

function AvatarGroupDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <AvatarGroup aria-label="Maintainers">
        {team.slice(0, 4).map((person) => (
          <Avatar key={person.name} role="img" aria-label={person.name}>
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
      <AvatarGroup max={3} aria-label="Reviewers">
        {team.map((person) => (
          <Avatar key={person.name} role="img" aria-label={person.name}>
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
      <AvatarGroup size="lg" max={4} total={128} aria-label="Contributors">
        {team.map((person) => (
          <Avatar key={person.name} role="img" aria-label={person.name}>
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    </div>
  );
}

const presence = [
  { name: "Ada Lovelace", initials: "AL", status: "Online", variant: "success" },
  { name: "Grace Hopper", initials: "GH", status: "Away", variant: "warning" },
  { name: "Katherine Johnson", initials: "KJ", status: "Do not disturb", variant: "destructive" },
  { name: "Margaret Hamilton", initials: "MH", status: "Offline", variant: "secondary" },
] as const;

function AvatarBadgeDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-5">
        {presence.map((person) => (
          <Avatar key={person.name} size="lg">
            <AvatarFallback>
              <span aria-hidden="true">{person.initials}</span>
              <span className="sr-only">{person.name}</span>
            </AvatarFallback>
            <AvatarBadge variant={person.variant} aria-label={person.status} />
          </Avatar>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Avatar size="lg" aria-hidden="true">
          <AvatarFallback>AL</AvatarFallback>
          <AvatarBadge>
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={3} />
          </AvatarBadge>
        </Avatar>
        <div className="text-sm">
          <p className="font-medium leading-tight">Ada Lovelace</p>
          <p className="text-muted-foreground">Verified maintainer</p>
        </div>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  avatar: AvatarDemo,
  "avatar-sizes": AvatarSizesDemo,
  "avatar-group": AvatarGroupDemo,
  "avatar-badge": AvatarBadgeDemo,
};

export default demos;
