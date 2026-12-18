"use client";

import {
  Archive02Icon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  FileAddIcon,
  FolderAddIcon,
  Link01Icon,
  Mail01Icon,
  Share08Icon,
  UserAdd01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";

import type { DemoMap } from "./types";

function MenubarDemo() {
  const [showSidebar, setShowSidebar] = React.useState(true);
  const [showWordCount, setShowWordCount] = React.useState(false);
  const [account, setAccount] = React.useState("ada");

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New document
            <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Open…
            <MenubarShortcut>⌘O</MenubarShortcut>
          </MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Open recent</MenubarSubTrigger>
            <MenubarSubContent className="w-48">
              <MenubarItem>Q3-roadmap.md</MenubarItem>
              <MenubarItem>launch-checklist.md</MenubarItem>
              <MenubarItem>release-notes.md</MenubarItem>
              <MenubarSeparator />
              <MenubarItem>Clear recent</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem>
            Save
            <MenubarShortcut>⌘S</MenubarShortcut>
          </MenubarItem>
          <MenubarItem disabled>Revert to saved</MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            Print…
            <MenubarShortcut>⌘P</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            Undo
            <MenubarShortcut>⌘Z</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Redo
            <MenubarShortcut>⇧⌘Z</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            Cut
            <MenubarShortcut>⌘X</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Copy
            <MenubarShortcut>⌘C</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Paste
            <MenubarShortcut>⌘V</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Find</MenubarSubTrigger>
            <MenubarSubContent className="w-52">
              <MenubarItem>
                Find…
                <MenubarShortcut>⌘F</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Find and replace…
                <MenubarShortcut>⌥⌘F</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Find next
                <MenubarShortcut>⌘G</MenubarShortcut>
              </MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={showSidebar} onCheckedChange={setShowSidebar}>
            Show sidebar
            <MenubarShortcut>⌘\</MenubarShortcut>
          </MenubarCheckboxItem>
          <MenubarCheckboxItem checked={showWordCount} onCheckedChange={setShowWordCount}>
            Show word count
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarItem inset>
            Zoom in
            <MenubarShortcut>⌘+</MenubarShortcut>
          </MenubarItem>
          <MenubarItem inset>
            Zoom out
            <MenubarShortcut>⌘−</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem inset>Enter full screen</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Account</MenubarTrigger>
        <MenubarContent>
          <MenubarLabel inset>Signed in as</MenubarLabel>
          <MenubarRadioGroup value={account} onValueChange={setAccount}>
            <MenubarRadioItem value="ada">Ada Lovelace</MenubarRadioItem>
            <MenubarRadioItem value="grace">Grace Hopper</MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarSeparator />
          <MenubarItem inset>Add account…</MenubarItem>
          <MenubarItem inset>Sign out</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

function MenubarIconsDemo() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Project</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <HugeiconsIcon icon={FileAddIcon} strokeWidth={2} aria-hidden="true" />
            New file
          </MenubarItem>
          <MenubarItem>
            <HugeiconsIcon icon={FolderAddIcon} strokeWidth={2} aria-hidden="true" />
            New folder
          </MenubarItem>
          <MenubarItem>
            <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} aria-hidden="true" />
            Duplicate
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            <HugeiconsIcon icon={Download01Icon} strokeWidth={2} aria-hidden="true" />
            Export as ZIP
          </MenubarItem>
          <MenubarItem>
            <HugeiconsIcon icon={Archive02Icon} strokeWidth={2} aria-hidden="true" />
            Archive
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
            Delete project
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Share</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <HugeiconsIcon icon={Link01Icon} strokeWidth={2} aria-hidden="true" />
            Copy link
          </MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>
              <HugeiconsIcon icon={Share08Icon} strokeWidth={2} aria-hidden="true" />
              Send to
            </MenubarSubTrigger>
            <MenubarSubContent className="w-44">
              <MenubarItem>
                <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} aria-hidden="true" />
                Email
              </MenubarItem>
              <MenubarItem>
                <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} aria-hidden="true" />
                Whole team
              </MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem>
            <HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} aria-hidden="true" />
            Invite people…
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

const fonts = [
  "Atkinson Hyperlegible",
  "DM Sans",
  "Fira Sans",
  "Geist",
  "IBM Plex Sans",
  "Inter",
  "Lato",
  "Manrope",
  "Merriweather",
  "Montserrat",
  "Noto Sans",
  "Nunito",
  "Open Sans",
  "Outfit",
  "Poppins",
  "Public Sans",
  "Roboto",
  "Source Sans 3",
  "Space Grotesk",
  "Work Sans",
];

const sizes = ["12", "14", "16", "18", "24", "32"];

function MenubarScrollDemo() {
  const [font, setFont] = React.useState("Inter");
  const [size, setSize] = React.useState("16");

  return (
    <div className="flex flex-col items-center gap-3">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Font</MenubarTrigger>
          <MenubarContent className="max-h-[min(16rem,var(--radix-menubar-content-available-height))]">
            <MenubarRadioGroup value={font} onValueChange={setFont}>
              {fonts.map((name) => (
                <MenubarRadioItem key={name} value={name}>
                  {name}
                </MenubarRadioItem>
              ))}
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Size</MenubarTrigger>
          <MenubarContent className="min-w-32">
            <MenubarRadioGroup value={size} onValueChange={setSize}>
              {sizes.map((value) => (
                <MenubarRadioItem key={value} value={value}>
                  {value} px
                </MenubarRadioItem>
              ))}
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <p aria-live="polite" className="text-muted-foreground text-sm">
        {font}, {size} px
      </p>
    </div>
  );
}

const demos: DemoMap = {
  menubar: MenubarDemo,
  "menubar-icons": MenubarIconsDemo,
  "menubar-scroll": MenubarScrollDemo,
};

export default demos;
