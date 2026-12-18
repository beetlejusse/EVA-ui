"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { DemoMap } from "./types";

function SelectDemo() {
  return (
    <Select defaultValue="member">
      <SelectTrigger className="w-48" aria-label="Role">
        <SelectValue placeholder="Select a role" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="owner">Owner</SelectItem>
        <SelectItem value="admin">Admin</SelectItem>
        <SelectItem value="member">Member</SelectItem>
        <SelectItem value="viewer">Viewer</SelectItem>
      </SelectContent>
    </Select>
  );
}

const timezones = [
  {
    region: "Americas",
    zones: [
      { value: "america/los_angeles", label: "Los Angeles (GMT-8)" },
      { value: "america/denver", label: "Denver (GMT-7)" },
      { value: "america/chicago", label: "Chicago (GMT-6)" },
      { value: "america/new_york", label: "New York (GMT-5)" },
      { value: "america/sao_paulo", label: "São Paulo (GMT-3)" },
    ],
  },
  {
    region: "Europe and Africa",
    zones: [
      { value: "europe/london", label: "London (GMT+0)" },
      { value: "europe/berlin", label: "Berlin (GMT+1)" },
      { value: "africa/lagos", label: "Lagos (GMT+1)" },
      { value: "africa/johannesburg", label: "Johannesburg (GMT+2)" },
      { value: "europe/istanbul", label: "Istanbul (GMT+3)" },
    ],
  },
  {
    region: "Asia and Pacific",
    zones: [
      { value: "asia/dubai", label: "Dubai (GMT+4)" },
      { value: "asia/kolkata", label: "Kolkata (GMT+5:30)" },
      { value: "asia/singapore", label: "Singapore (GMT+8)" },
      { value: "asia/tokyo", label: "Tokyo (GMT+9)" },
      { value: "australia/sydney", label: "Sydney (GMT+11)" },
      { value: "pacific/auckland", label: "Auckland (GMT+13)" },
    ],
  },
];

function SelectGroupsDemo() {
  return (
    <Select defaultValue="europe/london">
      <SelectTrigger className="w-64" aria-label="Time zone">
        <SelectValue placeholder="Select a time zone" />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {timezones.map((group, index) => (
          <React.Fragment key={group.region}>
            {index > 0 ? <SelectSeparator /> : null}
            <SelectGroup>
              <SelectLabel>{group.region}</SelectLabel>
              {group.zones.map((zone) => (
                <SelectItem key={zone.value} value={zone.value}>
                  {zone.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </React.Fragment>
        ))}
      </SelectContent>
    </Select>
  );
}

function SelectDisabledDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Select defaultValue="fra1">
        <SelectTrigger size="sm" className="w-52" aria-label="Region">
          <SelectValue placeholder="Select a region" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="fra1">Frankfurt</SelectItem>
          <SelectItem value="iad1">Washington, D.C.</SelectItem>
          <SelectItem value="sin1" disabled>
            Singapore (at capacity)
          </SelectItem>
          <SelectItem value="syd1" disabled>
            Sydney (coming soon)
          </SelectItem>
        </SelectContent>
      </Select>
      <Select disabled defaultValue="postgres">
        <SelectTrigger size="sm" className="w-40" aria-label="Database">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="postgres">Postgres 17</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

const topics = [
  { value: "billing", label: "Billing and invoices" },
  { value: "bug", label: "Something is broken" },
  { value: "feature", label: "Feature request" },
  { value: "other", label: "Something else" },
];

function SelectFormDemo() {
  const [topic, setTopic] = React.useState("");
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null);

  return (
    <form
      className="grid w-full max-w-xs gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get("topic");
        const selected = topics.find((option) => option.value === value);
        setMessage(
          selected
            ? { ok: true, text: `Thanks. Your request was filed under "${selected.label}".` }
            : { ok: false, text: "Choose a topic so we can route your request." }
        );
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="select-demo-topic">Topic</Label>
        <Select
          name="topic"
          required
          value={topic}
          onValueChange={(next) => {
            setTopic(next);
            setMessage(null);
          }}
        >
          <SelectTrigger
            id="select-demo-topic"
            className="w-full"
            aria-invalid={message && !message.ok ? true : undefined}
            aria-describedby="select-demo-topic-message"
          >
            <SelectValue placeholder="What do you need help with?" />
          </SelectTrigger>
          <SelectContent>
            {topics.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p
          id="select-demo-topic-message"
          role={message && !message.ok ? "alert" : "status"}
          className={
            message && !message.ok ? "text-destructive text-sm" : "text-muted-foreground text-sm"
          }
        >
          {message ? message.text : "We reply within one business day."}
        </p>
      </div>
      <Button type="submit">Send request</Button>
    </form>
  );
}

const demos: DemoMap = {
  select: SelectDemo,
  "select-groups": SelectGroupsDemo,
  "select-disabled": SelectDisabledDemo,
  "select-form": SelectFormDemo,
};

export default demos;
