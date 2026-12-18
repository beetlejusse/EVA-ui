"use client";

import * as React from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { Toaster, toast } from "@/components/ui/sonner";

import type { DemoMap } from "./types";

/**
 * Several demos share a page, but an app has one toast viewport. Every demo
 * asks for the toaster; only the first one mounted renders it, and every toast
 * is addressed to it by id, so a toast shows exactly once (and never in a
 * second, unrelated `<Toaster />` the host page may have).
 */
const TOASTER_ID = "sonner-demo";
const scoped = { toasterId: TOASTER_ID };

const claims: object[] = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify() {
  for (const listener of listeners) listener();
}

/** The docs site switches themes with a `.dark` class on `<html>`, not with the OS setting. */
function useDocumentTheme() {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    const root = document.documentElement;
    const sync = () => setTheme(root.classList.contains("dark") ? "dark" : "light");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

function DemoToaster() {
  const [claim] = React.useState(() => ({}));
  const theme = useDocumentTheme();
  const isOwner = React.useSyncExternalStore(
    subscribe,
    () => claims[0] === claim,
    () => false
  );

  React.useEffect(() => {
    claims.push(claim);
    notify();
    return () => {
      claims.splice(claims.indexOf(claim), 1);
      notify();
    };
  }, [claim]);

  if (!isOwner) return null;
  // Toasts belong to the viewport, so they take the page's theme, not a preview frame's.
  return createPortal(<Toaster id={TOASTER_ID} theme={theme} />, document.body);
}

function SonnerDemo() {
  return (
    <>
      <DemoToaster />
      <Button
        variant="outline"
        onClick={() =>
          toast("Invite sent", {
            ...scoped,
            description: "Grace Hopper will get an email at grace@evaui.dev.",
          })
        }
      >
        Send invite
      </Button>
    </>
  );
}

function SonnerTypesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <DemoToaster />
      <Button variant="outline" onClick={() => toast.success("Changes saved", scoped)}>
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Could not save changes", {
            ...scoped,
            description: "The connection dropped. Try again.",
          })
        }
      >
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.warning("Your session expires in 5 minutes", scoped)}
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.info("Version 0.2.0 is ready to install", scoped)}
      >
        Info
      </Button>
    </div>
  );
}

function SonnerActionDemo() {
  return (
    <>
      <DemoToaster />
      <Button
        variant="outline"
        onClick={() =>
          toast("Project archived", {
            ...scoped,
            description: "evaui-docs moved to the archive. It is deleted after 30 days.",
            action: {
              label: "Undo",
              onClick: () => toast.success("Project restored", scoped),
            },
          })
        }
      >
        Archive project
      </Button>
    </>
  );
}

/** A stand-in for a request: resolves after two seconds. */
function deploy() {
  return new Promise<{ url: string }>((resolve) => {
    setTimeout(() => resolve({ url: "evaui.dev" }), 2000);
  });
}

function SonnerPromiseDemo() {
  return (
    <>
      <DemoToaster />
      <Button
        onClick={() =>
          toast.promise(deploy, {
            ...scoped,
            loading: "Deploying to production…",
            success: (deployment) => `Deployed to ${deployment.url}`,
            error: "Deployment failed",
          })
        }
      >
        Deploy
      </Button>
    </>
  );
}

const demos: DemoMap = {
  sonner: SonnerDemo,
  "sonner-types": SonnerTypesDemo,
  "sonner-action": SonnerActionDemo,
  "sonner-promise": SonnerPromiseDemo,
};

export default demos;
