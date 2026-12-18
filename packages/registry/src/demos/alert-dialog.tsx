"use client";

import * as React from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import type { DemoMap } from "./types";

function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Publish release</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Publish v2.4.0 to everyone?</AlertDialogTitle>
          <AlertDialogDescription>
            The release becomes the default install for all 1,284 projects on the stable channel.
            You can roll it back from the release page.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Not yet</AlertDialogCancel>
          <AlertDialogAction>Publish</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function AlertDialogDestructiveDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Delete project</Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the evaui-docs project?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the project, its 3 environments, and 42 deployments. This
            action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function AlertDialogAsyncDemo() {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [removed, setRemoved] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  function handleConfirm(event: React.MouseEvent<HTMLButtonElement>) {
    // Keep the dialog open until the request settles.
    event.preventDefault();
    if (pending) return;
    setPending(true);
    timer.current = setTimeout(() => {
      setPending(false);
      setRemoved(true);
      setOpen(false);
    }, 1200);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          // Ignore Escape and Cancel while the request is in flight.
          if (pending) return;
          if (next) setRemoved(false);
          setOpen(next);
        }}
      >
        <AlertDialogTrigger asChild>
          <Button variant="outline">Remove member</Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Grace Hopper from the team?</AlertDialogTitle>
            <AlertDialogDescription>
              She loses access to every project in this workspace immediately. Her comments and
              commits stay where they are.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Keep member</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              aria-disabled={pending}
              className="aria-disabled:opacity-60"
              onClick={handleConfirm}
            >
              {pending ? "Removing…" : "Remove member"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p aria-live="polite" className="min-h-5 text-muted-foreground text-sm">
        {removed ? "Grace Hopper was removed from the team." : null}
      </p>
    </div>
  );
}

const demos: DemoMap = {
  "alert-dialog": AlertDialogDemo,
  "alert-dialog-destructive": AlertDialogDestructiveDemo,
  "alert-dialog-async": AlertDialogAsyncDemo,
};

export default demos;
