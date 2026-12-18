"use client";

import { Delete02Icon, SentIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AsyncButton, type AsyncButtonState } from "@/components/ui/async-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { DemoMap } from "./types";

/** Stands in for a request. */
const wait = (seconds: number) => new Promise<void>((done) => setTimeout(done, seconds * 1000));

function AsyncButtonDemo() {
  return (
    <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="font-semibold">Billing contact</h3>
      <p className="mt-1 text-muted-foreground text-sm">Receipts and renewal notices go here.</p>
      <div className="mt-5 grid gap-2">
        <Label htmlFor="async-button-demo-email">Email</Label>
        <Input id="async-button-demo-email" type="email" defaultValue="ada@evaui.dev" />
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-muted-foreground text-xs">Edited by Grace Hopper</p>
        <AsyncButton onClick={() => wait(1.6)} pendingLabel="Saving" successLabel="Saved">
          Save changes
        </AsyncButton>
      </div>
    </div>
  );
}

function AsyncButtonErrorDemo() {
  const attempts = React.useRef(0);

  const send = async () => {
    attempts.current += 1;
    await wait(1.4);
    if (attempts.current % 2 === 1) throw new Error("The mail server did not answer");
  };

  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-6 rounded-xl border bg-card py-4 ps-5 pe-4 shadow-sm">
      <div className="min-w-0">
        <p className="font-medium text-sm">Invoice 1042</p>
        <p className="mt-0.5 truncate text-muted-foreground text-sm tabular-nums">
          $2,400.00 to Hedy Lamarr
        </p>
      </div>
      <AsyncButton
        variant="outline"
        onClick={send}
        pendingLabel="Sending"
        successLabel="Sent"
        errorLabel="Try again"
        resetAfter={4}
      >
        <HugeiconsIcon icon={SentIcon} strokeWidth={2} />
        Send
      </AsyncButton>
    </div>
  );
}

const states: AsyncButtonState[] = ["idle", "pending", "success", "error"];

function AsyncButtonStatesDemo() {
  return (
    <div className="grid w-full max-w-lg gap-x-8 gap-y-5 @lg:grid-cols-[auto_1fr_1fr_auto] @lg:items-center">
      {states.map((state) => (
        <React.Fragment key={state}>
          <p className="font-mono text-muted-foreground text-xs max-sm:mt-2">{state}</p>
          <div>
            <AsyncButton
              state={state}
              pendingLabel="Publishing"
              successLabel="Published"
              errorLabel="Not published"
            >
              Publish
            </AsyncButton>
          </div>
          <div>
            <AsyncButton state={state} variant="secondary" size="sm">
              Sync now
            </AsyncButton>
          </div>
          <div>
            <AsyncButton state={state} variant="outline" size="icon" aria-label="Delete draft">
              <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
            </AsyncButton>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

const demos: DemoMap = {
  "async-button": AsyncButtonDemo,
  "async-button-error": AsyncButtonErrorDemo,
  "async-button-states": AsyncButtonStatesDemo,
};

export default demos;
