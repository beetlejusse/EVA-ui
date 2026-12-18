"use client";

import * as React from "react";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import type { DemoMap } from "./types";

function SwitchDemo() {
  return (
    <div className="flex items-center gap-3">
      <Switch id="switch-demo-airplane" />
      <Label htmlFor="switch-demo-airplane">Airplane mode</Label>
    </div>
  );
}

function SwitchSizesDemo() {
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <Switch id="switch-demo-size-sm" size="sm" defaultChecked />
        <Label htmlFor="switch-demo-size-sm">Small</Label>
      </div>
      <div className="flex items-center gap-3">
        <Switch id="switch-demo-size-default" defaultChecked />
        <Label htmlFor="switch-demo-size-default">Default</Label>
      </div>
    </div>
  );
}

const settings = [
  {
    id: "mentions",
    title: "Mentions",
    description: "Notify me when someone mentions me in a comment.",
    defaultChecked: true,
    disabled: false,
  },
  {
    id: "digest",
    title: "Weekly digest",
    description: "A summary of activity in your workspaces, every Monday.",
    defaultChecked: false,
    disabled: false,
  },
  {
    id: "security",
    title: "Security alerts",
    description: "Sign-ins from new devices. Required for workspace owners.",
    defaultChecked: true,
    disabled: true,
  },
];

function SwitchSettingsDemo() {
  return (
    <div className="w-full max-w-md divide-y rounded-lg border">
      {settings.map((setting) => {
        const id = `switch-demo-setting-${setting.id}`;
        return (
          <div key={setting.id} className="flex items-center justify-between gap-6 p-4">
            <div className="grid gap-1.5">
              <Label htmlFor={id}>{setting.title}</Label>
              <p id={`${id}-description`} className="text-muted-foreground text-sm">
                {setting.description}
              </p>
            </div>
            <Switch
              id={id}
              name={setting.id}
              defaultChecked={setting.defaultChecked}
              disabled={setting.disabled}
              aria-describedby={`${id}-description`}
            />
          </div>
        );
      })}
    </div>
  );
}

function SwitchControlledDemo() {
  const [enabled, setEnabled] = React.useState(false);

  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="flex items-center justify-between gap-6">
        <Label htmlFor="switch-demo-two-factor">Two-factor authentication</Label>
        <Switch id="switch-demo-two-factor" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {enabled
          ? "On. We will ask for a code from your authenticator app at sign-in."
          : "Off. Your account is protected by your password only."}
      </p>
    </div>
  );
}

const demos: DemoMap = {
  switch: SwitchDemo,
  "switch-sizes": SwitchSizesDemo,
  "switch-settings": SwitchSettingsDemo,
  "switch-controlled": SwitchControlledDemo,
};

export default demos;
