"use client";

import {
  Alert02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  ShieldKeyIcon,
  WifiDisconnected01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import type { DemoMap } from "./types";

function AlertDemo() {
  return (
    <Alert role="status" className="max-w-md">
      <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} aria-hidden="true" />
      <AlertTitle>Your trial ends in 3 days</AlertTitle>
      <AlertDescription>
        Add a payment method before March 14 to keep your projects online.
      </AlertDescription>
    </Alert>
  );
}

function AlertVariantsDemo() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert role="status">
        <HugeiconsIcon icon={ShieldKeyIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Two-factor authentication is off</AlertTitle>
        <AlertDescription>
          Turn it on in security settings to protect your account.
        </AlertDescription>
      </Alert>
      <Alert role="status" variant="info">
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>A new version is available</AlertTitle>
        <AlertDescription>evaui 0.2 adds 40 components. Read the changelog first.</AlertDescription>
      </Alert>
      <Alert role="status" variant="success">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Domain verified</AlertTitle>
        <AlertDescription>evaui.dev now points to this project.</AlertDescription>
      </Alert>
      <Alert role="status" variant="warning">
        <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Storage is almost full</AlertTitle>
        <AlertDescription>You have used 9.1 GB of your 10 GB plan this month.</AlertDescription>
      </Alert>
      <Alert role="status" variant="destructive">
        <HugeiconsIcon icon={CancelCircleIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>
          The card ending in 4242 was declined. Update your billing details to retry.
        </AlertDescription>
      </Alert>
    </div>
  );
}

function AlertActionDemo() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      <Alert role="status" variant="info">
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Update available</AlertTitle>
        <AlertDescription>
          Version 0.2.0 is ready. Restart to finish installing it.
        </AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Restart
          </Button>
        </AlertAction>
      </Alert>
      <Alert role="status" variant="warning">
        <HugeiconsIcon icon={WifiDisconnected01Icon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>You are offline</AlertTitle>
        <AlertAction>
          <Button size="sm" variant="outline">
            Retry
          </Button>
        </AlertAction>
      </Alert>
    </div>
  );
}

function AlertLiveDemo() {
  const [failed, setFailed] = React.useState(false);
  const saveRef = React.useRef<HTMLButtonElement>(null);

  return (
    <div className="grid w-full max-w-md justify-items-start gap-4">
      <Button ref={saveRef} onClick={() => setFailed(true)}>
        Save changes
      </Button>
      {failed ? (
        <Alert variant="destructive">
          <HugeiconsIcon icon={CancelCircleIcon} strokeWidth={2} aria-hidden="true" />
          <AlertTitle>Your changes were not saved</AlertTitle>
          <AlertDescription>
            The connection dropped. Check your network and try again.
          </AlertDescription>
          <AlertAction>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setFailed(false);
                // The button is about to unmount: send focus back to what opened the alert.
                saveRef.current?.focus();
              }}
            >
              Dismiss
            </Button>
          </AlertAction>
        </Alert>
      ) : (
        <p className="text-muted-foreground text-sm">
          Saving fails on purpose, to show an alert that is announced as it appears.
        </p>
      )}
    </div>
  );
}

const demos: DemoMap = {
  alert: AlertDemo,
  "alert-variants": AlertVariantsDemo,
  "alert-action": AlertActionDemo,
  "alert-live": AlertLiveDemo,
};

export default demos;
