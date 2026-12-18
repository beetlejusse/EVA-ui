"use client";

import {
  ArrowDown01Icon,
  Copy01Icon,
  CreditCardIcon,
  Delete02Icon,
  File01Icon,
  Key01Icon,
  Link01Icon,
  Logout01Icon,
  Mail01Icon,
  Message01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  Settings01Icon,
  UserAdd01Icon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { DemoMap } from "./types";

function DropdownMenuDemo() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <span
            aria-hidden="true"
            className="flex size-6 items-center justify-center rounded-full bg-primary font-medium text-[0.625rem] text-primary-foreground"
          >
            AL
          </span>
          Ada Lovelace
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel className="grid gap-1 font-normal">
          <span className="font-medium leading-none">Ada Lovelace</span>
          <span className="text-muted-foreground text-xs leading-none">ada@evaui.dev</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <HugeiconsIcon icon={UserIcon} strokeWidth={2} aria-hidden="true" />
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <HugeiconsIcon icon={CreditCardIcon} strokeWidth={2} aria-hidden="true" />
            Billing
            <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <HugeiconsIcon icon={Settings01Icon} strokeWidth={2} aria-hidden="true" />
            Settings
            <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} aria-hidden="true" />
            Team
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} aria-hidden="true" />
              Invite people
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-44">
              <DropdownMenuItem>
                <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} aria-hidden="true" />
                Email
              </DropdownMenuItem>
              <DropdownMenuItem>
                <HugeiconsIcon icon={Message01Icon} strokeWidth={2} aria-hidden="true" />
                Message
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <HugeiconsIcon icon={Link01Icon} strokeWidth={2} aria-hidden="true" />
                Copy invite link
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem disabled>
            <HugeiconsIcon icon={Key01Icon} strokeWidth={2} aria-hidden="true" />
            API keys
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} aria-hidden="true" />
          Log out
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DropdownMenuOptionsDemo() {
  const [showStatusBar, setShowStatusBar] = React.useState(true);
  const [showMinimap, setShowMinimap] = React.useState(false);
  const [density, setDensity] = React.useState("comfortable");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">View options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuLabel>Panels</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={showStatusBar} onCheckedChange={setShowStatusBar}>
          Status bar
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={showMinimap} onCheckedChange={setShowMinimap}>
          Minimap
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked disabled>
          Activity log
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Density</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="spacious">Spacious</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem inset>Reset to defaults</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DropdownMenuActionsDemo() {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [deleted, setDeleted] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const undoRef = React.useRef<HTMLButtonElement>(null);
  const wasDeleted = React.useRef(false);

  // Undo swaps the row back in: move focus to it instead of losing it.
  React.useEffect(() => {
    if (wasDeleted.current && !deleted) triggerRef.current?.focus();
    wasDeleted.current = deleted;
  }, [deleted]);

  return (
    <div className="w-full max-w-sm">
      {deleted ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed p-3 ps-4">
          <p className="text-muted-foreground text-sm">Q3-roadmap.pdf was deleted.</p>
          <Button ref={undoRef} variant="ghost" size="sm" onClick={() => setDeleted(false)}>
            Undo
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
          >
            <HugeiconsIcon icon={File01Icon} strokeWidth={2} className="size-4" />
          </span>
          <div className="grid min-w-0 flex-1 gap-0.5">
            <p className="truncate font-medium text-sm leading-none">Q3-roadmap.pdf</p>
            <p className="text-muted-foreground text-xs">2.4 MB · Edited yesterday</p>
          </div>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                ref={triggerRef}
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Actions for Q3-roadmap.pdf"
              >
                <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44"
              onCloseAutoFocus={(event) => {
                // The confirmation dialog owns focus now; do not pull it back to the trigger.
                if (confirmOpen) event.preventDefault();
              }}
            >
              <DropdownMenuItem>
                <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} aria-hidden="true" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem>
                <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} aria-hidden="true" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem>
                <HugeiconsIcon icon={Link01Icon} strokeWidth={2} aria-hidden="true" />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
                <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
                Delete…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent
          className="sm:max-w-md"
          onCloseAutoFocus={(event) => {
            // There is no AlertDialogTrigger, so send focus back by hand.
            event.preventDefault();
            (deleted ? undoRef : triggerRef).current?.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Q3-roadmap.pdf?</AlertDialogTitle>
            <AlertDialogDescription>
              The file is removed for everyone it was shared with. You can restore it from the trash
              for 30 days.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => setDeleted(true)}>
              Delete file
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DropdownMenuRtlDemo() {
  const [notifications, setNotifications] = React.useState(true);

  return (
    <div dir="rtl" lang="ar">
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <Button variant="outline">الحساب</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" lang="ar" className="w-52">
          <DropdownMenuLabel>حسابي</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            الملف الشخصي
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            الإعدادات
            <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>دعوة مستخدمين</DropdownMenuSubTrigger>
            <DropdownMenuSubContent lang="ar" className="w-44">
              <DropdownMenuItem>البريد الإلكتروني</DropdownMenuItem>
              <DropdownMenuItem>رسالة</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuCheckboxItem checked={notifications} onCheckedChange={setNotifications}>
            الإشعارات
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">تسجيل الخروج</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

const demos: DemoMap = {
  "dropdown-menu": DropdownMenuDemo,
  "dropdown-menu-options": DropdownMenuOptionsDemo,
  "dropdown-menu-actions": DropdownMenuActionsDemo,
  "dropdown-menu-rtl": DropdownMenuRtlDemo,
};

export default demos;
