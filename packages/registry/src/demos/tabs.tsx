"use client";

import {
  Analytics01Icon,
  CreditCardIcon,
  Home01Icon,
  Notification01Icon,
  SecurityLockIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { DemoMap } from "./types";

function TabsDemo() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-sm">
      <TabsList className="w-full" aria-label="Account settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <form
          className="grid gap-4 rounded-lg border bg-card p-4 text-card-foreground"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid gap-2">
            <Label htmlFor="tabs-demo-name">Name</Label>
            <Input id="tabs-demo-name" name="name" defaultValue="Ada Lovelace" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tabs-demo-email">Email</Label>
            <Input id="tabs-demo-email" name="email" type="email" defaultValue="ada@evaui.dev" />
          </div>
          <Button type="submit" className="justify-self-start">
            Save changes
          </Button>
        </form>
      </TabsContent>
      <TabsContent value="password">
        <form
          className="grid gap-4 rounded-lg border bg-card p-4 text-card-foreground"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid gap-2">
            <Label htmlFor="tabs-demo-current">Current password</Label>
            <Input id="tabs-demo-current" name="current" type="password" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tabs-demo-new">New password</Label>
            <Input id="tabs-demo-new" name="new" type="password" />
          </div>
          <Button type="submit" className="justify-self-start">
            Update password
          </Button>
        </form>
      </TabsContent>
    </Tabs>
  );
}

function TabsLineDemo() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-lg">
      <TabsList variant="line" aria-label="Project">
        <TabsTrigger value="overview">
          <HugeiconsIcon icon={Home01Icon} strokeWidth={2} aria-hidden="true" />
          Overview
        </TabsTrigger>
        <TabsTrigger value="analytics">
          <HugeiconsIcon icon={Analytics01Icon} strokeWidth={2} aria-hidden="true" />
          Analytics
        </TabsTrigger>
        <TabsTrigger value="members">
          <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} aria-hidden="true" />
          Members
          <Badge variant="secondary" className="h-5 min-w-5 px-1 tabular-nums">
            8
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="billing" disabled>
          <HugeiconsIcon icon={CreditCardIcon} strokeWidth={2} aria-hidden="true" />
          Billing
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="py-3 text-muted-foreground text-sm">
        Three deployments shipped this week. The latest went live four hours ago and is serving all
        production traffic.
      </TabsContent>
      <TabsContent value="analytics" className="py-3 text-muted-foreground text-sm">
        48,210 page views in the last 30 days, up 12% on the month before. Median response time is
        86 ms.
      </TabsContent>
      <TabsContent value="members" className="py-3 text-muted-foreground text-sm">
        Eight people have access. Ada Lovelace and Grace Hopper are owners; everyone else can deploy
        but not change billing.
      </TabsContent>
      <TabsContent value="billing" className="py-3 text-muted-foreground text-sm">
        Billing is managed by the workspace owner.
      </TabsContent>
    </Tabs>
  );
}

const settings = [
  {
    value: "profile",
    label: "Profile",
    icon: UserIcon,
    title: "Public profile",
    body: "Your name and avatar are shown next to comments, reviews, and deployments.",
  },
  {
    value: "security",
    label: "Security",
    icon: SecurityLockIcon,
    title: "Sign-in and security",
    body: "Two-factor authentication is on. You last signed in from Chrome on macOS.",
  },
  {
    value: "notifications",
    label: "Notifications",
    icon: Notification01Icon,
    title: "Notifications",
    body: "You get an email when a deployment fails and a weekly digest every Monday.",
  },
];

function TabsVerticalDemo() {
  return (
    <Tabs defaultValue="profile" orientation="vertical" className="w-full max-w-lg">
      <TabsList variant="line" aria-label="Settings">
        {settings.map((section) => (
          <TabsTrigger key={section.value} value={section.value}>
            <HugeiconsIcon icon={section.icon} strokeWidth={2} aria-hidden="true" />
            {section.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {settings.map((section) => (
        <TabsContent key={section.value} value={section.value} className="grid content-start gap-1">
          <h3 className="font-medium text-sm">{section.title}</h3>
          <p className="text-muted-foreground text-sm">{section.body}</p>
        </TabsContent>
      ))}
    </Tabs>
  );
}

const demos: DemoMap = {
  tabs: TabsDemo,
  "tabs-line": TabsLineDemo,
  "tabs-vertical": TabsVerticalDemo,
};

export default demos;
