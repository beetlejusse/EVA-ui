"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Progress, ProgressCircle } from "@/components/ui/progress";

import type { DemoMap } from "./types";

const TOTAL_MB = 13.1;

function ProgressDemo() {
  const [value, setValue] = React.useState(12);

  // Simulate an upload: advance until full, and stop the timer on unmount.
  React.useEffect(() => {
    if (value >= 100) return;
    const timer = setTimeout(() => setValue((current) => Math.min(current + 11, 100)), 700);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="grid w-full max-w-sm gap-2">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span id="progress-demo-upload" className="truncate font-medium">
          Uploading design-tokens.zip
        </span>
        <span className="text-muted-foreground tabular-nums">{value}%</span>
      </div>
      <Progress value={value} aria-labelledby="progress-demo-upload" />
      <div className="flex items-center justify-between gap-4">
        <p className="text-muted-foreground text-xs tabular-nums">
          {value < 100
            ? `${((TOTAL_MB * value) / 100).toFixed(1)} MB of ${TOTAL_MB} MB`
            : "Upload complete"}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setValue(0)}>
          Restart
        </Button>
      </div>
    </div>
  );
}

function ProgressIndeterminateDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <span id="progress-demo-sync" className="font-medium text-sm">
        Syncing the registry…
      </span>
      <Progress aria-labelledby="progress-demo-sync" />
      <p className="text-muted-foreground text-xs">Checking 61 components for updates.</p>
    </div>
  );
}

const steps = ["Account", "Workspace", "Billing", "Review"];

function ProgressStepsDemo() {
  const [step, setStep] = React.useState(2);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{steps[step - 1]}</span>
        <span className="text-muted-foreground tabular-nums">
          Step {step} of {steps.length}
        </span>
      </div>
      <Progress
        value={step}
        max={steps.length}
        aria-label="Setup progress"
        getValueLabel={(value, max) => `Step ${value} of ${max}`}
      />
      <div className="flex justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={step === 1}
          onClick={() => setStep((current) => current - 1)}
        >
          Back
        </Button>
        <Button
          size="sm"
          disabled={step === steps.length}
          onClick={() => setStep((current) => current + 1)}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

function ProgressCircleDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <ProgressCircle value={64} aria-label="Storage used">
        64%
      </ProgressCircle>
      <ProgressCircle
        value={3}
        max={5}
        size={72}
        thickness={6}
        aria-label="Onboarding"
        getValueLabel={(value, max) => `${value} of ${max} steps done`}
      >
        <span className="text-sm">3/5</span>
      </ProgressCircle>
      <ProgressCircle
        value={100}
        aria-label="Build"
        className="text-emerald-700 dark:text-emerald-400"
      >
        <HugeiconsIcon
          icon={Tick02Icon}
          strokeWidth={2.5}
          className="size-5 text-emerald-700 dark:text-emerald-400"
        />
      </ProgressCircle>
      <ProgressCircle size={32} thickness={3} aria-label="Loading" />
    </div>
  );
}

const demos: DemoMap = {
  progress: ProgressDemo,
  "progress-indeterminate": ProgressIndeterminateDemo,
  "progress-steps": ProgressStepsDemo,
  "progress-circle": ProgressCircleDemo,
};

export default demos;
