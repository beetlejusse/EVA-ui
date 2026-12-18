"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import type { DemoMap } from "./types";

function CheckboxDemo() {
  return (
    <div className="flex items-start gap-3">
      <Checkbox
        id="checkbox-demo-updates"
        defaultChecked
        aria-describedby="checkbox-demo-updates-hint"
      />
      <div className="grid gap-1.5">
        <Label htmlFor="checkbox-demo-updates">Email me product updates</Label>
        <p id="checkbox-demo-updates-hint" className="text-muted-foreground text-sm">
          One short email a month. Unsubscribe at any time.
        </p>
      </div>
    </div>
  );
}

const permissions = [
  { id: "read", label: "Read repositories" },
  { id: "write", label: "Push commits" },
  { id: "deploy", label: "Trigger deployments" },
];

function CheckboxIndeterminateDemo() {
  const [granted, setGranted] = React.useState<string[]>(["read", "write"]);

  const allChecked = granted.length === permissions.length;
  const parentState = allChecked ? true : granted.length > 0 ? "indeterminate" : false;

  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="flex items-center gap-3">
        <Checkbox
          id="checkbox-demo-all"
          checked={parentState}
          onCheckedChange={(checked) =>
            setGranted(checked === true ? permissions.map((permission) => permission.id) : [])
          }
          aria-controls={permissions
            .map((permission) => `checkbox-demo-permission-${permission.id}`)
            .join(" ")}
        />
        <Label htmlFor="checkbox-demo-all">All permissions</Label>
      </div>
      <div className="grid gap-3 ps-7">
        {permissions.map((permission) => (
          <div key={permission.id} className="flex items-center gap-3">
            <Checkbox
              id={`checkbox-demo-permission-${permission.id}`}
              checked={granted.includes(permission.id)}
              onCheckedChange={(checked) =>
                setGranted((current) =>
                  checked === true
                    ? [...current, permission.id]
                    : current.filter((id) => id !== permission.id)
                )
              }
            />
            <Label htmlFor={`checkbox-demo-permission-${permission.id}`} className="font-normal">
              {permission.label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}

function CheckboxStatesDemo() {
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <Checkbox id="checkbox-demo-disabled" disabled />
        <Label htmlFor="checkbox-demo-disabled">Disabled</Label>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox id="checkbox-demo-disabled-checked" disabled defaultChecked />
        <Label htmlFor="checkbox-demo-disabled-checked">Disabled and checked</Label>
      </div>
      <div className="flex items-start gap-3">
        <Checkbox
          id="checkbox-demo-invalid"
          aria-invalid="true"
          aria-describedby="checkbox-demo-invalid-message"
        />
        <div className="grid gap-1.5">
          <Label htmlFor="checkbox-demo-invalid">I accept the terms of service</Label>
          <p id="checkbox-demo-invalid-message" className="text-destructive text-sm">
            You need to accept the terms to continue.
          </p>
        </div>
      </div>
    </div>
  );
}

const channels = [
  { value: "email", label: "Email" },
  { value: "push", label: "Push notifications" },
  { value: "sms", label: "Text messages" },
];

function CheckboxFormDemo() {
  const [submitted, setSubmitted] = React.useState<string[] | null>(null);

  return (
    <form
      className="grid w-full max-w-xs gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(data.getAll("channels").map(String));
      }}
    >
      <fieldset className="grid gap-3">
        <legend className="mb-3 font-medium text-sm">Notify me by</legend>
        {channels.map((channel) => (
          <div key={channel.value} className="flex items-center gap-3">
            <Checkbox
              id={`checkbox-demo-channel-${channel.value}`}
              name="channels"
              value={channel.value}
              defaultChecked={channel.value === "email"}
            />
            <Label htmlFor={`checkbox-demo-channel-${channel.value}`} className="font-normal">
              {channel.label}
            </Label>
          </div>
        ))}
      </fieldset>
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm">
          Save preferences
        </Button>
        <output className="text-muted-foreground text-sm" aria-live="polite">
          {submitted === null
            ? null
            : submitted.length > 0
              ? `Saved: ${submitted.join(", ")}`
              : "Saved: none"}
        </output>
      </div>
    </form>
  );
}

const demos: DemoMap = {
  checkbox: CheckboxDemo,
  "checkbox-indeterminate": CheckboxIndeterminateDemo,
  "checkbox-states": CheckboxStatesDemo,
  "checkbox-form": CheckboxFormDemo,
};

export default demos;
