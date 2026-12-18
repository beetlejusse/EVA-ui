"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import type { DemoMap } from "./types";

function SpinnerDemo() {
  return <Spinner className="size-6" />;
}

function SpinnerSizesDemo() {
  return (
    <div className="flex items-center justify-center gap-6">
      <Spinner className="size-3" />
      <Spinner />
      <Spinner className="size-6" />
      <Spinner className="size-8 text-primary" />
    </div>
  );
}

function SpinnerButtonDemo() {
  const [saving, setSaving] = React.useState(false);

  // Pretend the request takes two seconds; stop the timer on unmount.
  React.useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => setSaving(false), 2000);
    return () => clearTimeout(timer);
  }, [saving]);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button disabled={saving} onClick={() => setSaving(true)}>
        {saving ? <Spinner aria-hidden="true" /> : null}
        {saving ? "Saving…" : "Save changes"}
      </Button>
      <Button variant="outline" disabled>
        <Spinner aria-hidden="true" />
        Please wait
      </Button>
    </div>
  );
}

function SpinnerTextDemo() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <p role="status" className="flex items-center gap-2 text-muted-foreground text-sm">
        <Spinner aria-hidden="true" />
        Loading your workspace…
      </p>
      <div
        role="status"
        className="flex flex-col items-center gap-3 rounded-lg border bg-card p-6 text-center text-card-foreground"
      >
        <Spinner aria-hidden="true" className="size-6 text-primary" />
        <div className="grid gap-1">
          <p className="font-medium text-sm">Importing 1,248 contacts</p>
          <p className="text-muted-foreground text-sm">This usually takes under a minute.</p>
        </div>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  spinner: SpinnerDemo,
  "spinner-sizes": SpinnerSizesDemo,
  "spinner-button": SpinnerButtonDemo,
  "spinner-text": SpinnerTextDemo,
};

export default demos;
