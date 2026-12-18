"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { DemoMap } from "./types";

function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Edit profile</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Update how your name appears to teammates. Changes save when you are done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="dialog-demo-name">Name</Label>
              <Input id="dialog-demo-name" name="name" defaultValue="Ada Lovelace" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dialog-demo-username">Username</Label>
              <Input id="dialog-demo-username" name="username" defaultValue="@ada" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button type="submit">Save changes</Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const sections = [
  "Components are distributed as source. Installing one copies its file into your project, where it becomes ordinary code that you own.",
  "Nothing is fetched at runtime and no package is added on our behalf. The only dependencies are the ones the component itself imports.",
  "Because the file is yours, updates are opt-in. Re-run the add command when you want the newer version, and review the diff like any other change.",
  "Every interactive component is built on a headless primitive, so keyboard support, focus management, and ARIA semantics come with it.",
  "Theme tokens are plain CSS variables. Override them once and every component follows, in light and dark mode.",
  "The registry itself is a folder of static JSON. You can mirror it, fork it, or point the namespace at your own host.",
];

function DialogScrollDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Read the terms</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[min(32rem,calc(100dvh-2rem))] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>How the registry works</DialogTitle>
          <DialogDescription>Long content scrolls inside the panel.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 text-muted-foreground text-sm leading-relaxed">
          {sections.map((section) => (
            <p key={section}>{section}</p>
          ))}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Got it</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogNoCloseDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Share link</Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this page</DialogTitle>
          <DialogDescription>Anyone with the link can view it.</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Label htmlFor="dialog-demo-link" className="sr-only">
            Link
          </Label>
          <Input
            id="dialog-demo-link"
            defaultValue="https://evaui.dev/components/dialog"
            readOnly
          />
        </div>
        <DialogFooter className="sm:justify-start">
          <DialogClose asChild>
            <Button variant="secondary">Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const demos: DemoMap = {
  dialog: DialogDemo,
  "dialog-scroll": DialogScrollDemo,
  "dialog-no-close": DialogNoCloseDemo,
};

export default demos;
