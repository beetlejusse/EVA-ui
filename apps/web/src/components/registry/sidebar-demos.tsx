"use client";

import {
  ArrowUp02Icon,
  HelpCircleIcon,
  RecordIcon,
  Wallet02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import {
  defaultNavItems,
  findNavItem,
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
} from "@evaui/registry/ui/sidebar";
import {
  defaultSidebarFooterItems,
  defaultSidebarItems,
  Sidebar as RailSidebar,
  type SidebarRailItem,
} from "@evaui/registry/ui/sidebar-v2";

import { ArrowUpRight, X } from "@/components/icons";

/*
 * Sidebar demos. Each sidebar is shown exactly as its original standalone app
 * presents it — same shell, same background, same content — first as a blurred
 * inline preview, then full-size in a floating fullscreen modal so the real
 * layout behavior can be inspected.
 */

/* ─────────────────────── blurred preview → fullscreen ────────────────────── */

function FullscreenFrame({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setOpen(false), []);

  // Escape closes; body scroll locks while the modal is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  return (
    <>
      {/* inline preview: the real demo, blurred, with a single call to action */}
      <div className="relative h-[26rem] w-full overflow-hidden rounded-2xl border border-border sm:h-[30rem]">
        <div aria-hidden className="pointer-events-none h-full w-full scale-[1.03] select-none blur-[2px]">
          {children}
        </div>
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/25">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background/90 px-5 py-2.5 font-medium text-sm shadow-lg backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Open fullscreen preview
            <ArrowUpRight className="size-4" />
          </button>
        </div>
      </div>

      {/* floating fullscreen modal — detached from every edge */}
      {open && mounted
        ? createPortal(
            <div role="dialog" aria-modal="true" aria-label={`${title} fullscreen preview`} className="fixed inset-0 z-[100]">
              <button
                type="button"
                aria-label="Close preview"
                onClick={close}
                className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-sm"
              />
              <div className="absolute inset-3 overflow-hidden rounded-3xl border border-border bg-background shadow-2xl sm:inset-6 lg:inset-10">
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={close}
                  className="absolute top-4 right-4 z-50 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <X className="size-4" />
                </button>
                <div className="h-full w-full">{children}</div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

/* ────────────── shell 1: collapsible sidebar (original app) ─────────────── */

const cardClasses =
  "rounded-[28px] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04),0_10px_30px_-12px_rgba(28,25,23,0.08)] dark:bg-[#232120] dark:shadow-none dark:ring-1 dark:ring-white/[0.06]";

function SectionCard({ title }: { title: string }) {
  return (
    <section className={`mt-8 p-6 lg:p-8 ${cardClasses}`}>
      <h2 className="font-semibold text-stone-900 text-xl tracking-tight lg:text-2xl dark:text-stone-100">
        {title}
      </h2>
      <p className="mt-3 max-w-prose text-[15px] text-stone-600 leading-7 dark:text-stone-400">
        This is the <span className="font-medium text-stone-900 dark:text-stone-100">{title}</span>{" "}
        section — swap this card for your own content. The heading and this area follow the sidebar
        selection automatically.
      </p>
    </section>
  );
}

function Sparkline() {
  return (
    <svg viewBox="0 0 190 76" className="h-[72px] w-[180px] overflow-visible" aria-hidden>
      <motion.path
        d="M2 60 C 20 60 28 66 42 65 C 56 64 60 42 74 31 C 83 24 90 23 100 21 C 113 18 119 9 132 11 C 145 13 149 30 161 37 C 170 42 180 39 188 35"
        fill="none"
        stroke="#059669"
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, delay: 0.35, ease: "easeInOut" }}
      />
    </svg>
  );
}

function OverviewCard() {
  return (
    <section className={`mt-8 p-6 lg:p-8 ${cardClasses}`}>
      <h2 className="font-semibold text-stone-900 text-xl tracking-tight lg:text-2xl dark:text-stone-100">
        Overview
      </h2>
      <div className="mt-6 grid size-14 place-items-center rounded-full bg-stone-100 dark:bg-stone-800">
        <HugeiconsIcon
          icon={Wallet02Icon}
          size={24}
          strokeWidth={1.5}
          className="text-stone-700 dark:text-stone-300"
        />
      </div>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-8">
        <div>
          <div className="flex items-center gap-1.5 font-medium text-[15px] text-stone-500 dark:text-stone-400">
            Earnings
            <HugeiconsIcon
              icon={HelpCircleIcon}
              size={16}
              strokeWidth={1.5}
              className="text-stone-400 dark:text-stone-500"
            />
          </div>
          <p className="mt-1 font-semibold text-[56px] text-stone-900 leading-none tracking-tight lg:text-[64px] dark:text-stone-50">
            $128k
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 rounded-lg bg-emerald-600/10 px-2 py-1 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <HugeiconsIcon icon={ArrowUp02Icon} size={14} strokeWidth={2.25} />
              36.8%
            </span>
            <span className="font-medium text-stone-400 dark:text-stone-500">vs last year</span>
          </div>
        </div>
        <Sparkline />
      </div>
    </section>
  );
}

const activityItems = [
  { title: "Radiant UI Kit", detail: "New sale", meta: "+$59", time: "2m ago", dot: "bg-emerald-500" },
  { title: "Mobile Templates", detail: "Draft updated", meta: "", time: "26m ago", dot: "bg-orange-400" },
  { title: "Analytics Pro", detail: "New comment", meta: "", time: "1h ago", dot: "bg-stone-300 dark:bg-stone-600" },
  { title: "Icons Pack v2", detail: "Scheduled release", meta: "", time: "3h ago", dot: "bg-stone-300 dark:bg-stone-600" },
];

function ActivityCard() {
  return (
    <section className={`mt-6 p-6 lg:p-8 ${cardClasses}`}>
      <h2 className="font-semibold text-stone-900 text-xl tracking-tight lg:text-2xl dark:text-stone-100">
        Product <span className="text-stone-400 dark:text-stone-500">activity</span>
      </h2>
      <ul className="mt-5 divide-y divide-stone-100 dark:divide-stone-800">
        {activityItems.map((item) => (
          <li
            key={item.title}
            className="-mx-3 flex items-center gap-3.5 rounded-2xl px-3 py-3.5 transition-colors hover:bg-stone-50 dark:hover:bg-white/[0.03]"
          >
            <span className={`size-2 shrink-0 rounded-full ${item.dot}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-[15px] text-stone-900 dark:text-stone-100">
                {item.title}
              </p>
              <p className="truncate text-sm text-stone-500 dark:text-stone-400">{item.detail}</p>
            </div>
            {item.meta && (
              <span className="font-semibold text-emerald-700 text-sm dark:text-emerald-400">
                {item.meta}
              </span>
            )}
            <span className="font-medium text-sm text-stone-400 dark:text-stone-500">
              {item.time}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The collapsible sidebar exactly as its original standalone app frames it. */
export function SidebarAppShell() {
  const [activeId, setActiveId] = useState("product-dashboard");
  const entry = findNavItem(defaultNavItems, activeId);
  const dark = entry?.group?.label ?? entry?.item.label ?? "";
  const gray = entry?.group ? entry.item.label.toLowerCase() : "overview";

  return (
    <SidebarProvider>
      <div className="flex h-full w-full overflow-hidden bg-[#f0eeeb] text-stone-900 dark:bg-[#1b1917] dark:text-stone-100 [&_aside]:!static [&_aside]:!block [&_aside]:!h-full">
        <Sidebar
          activeId={activeId}
          onSelect={setActiveId}
          user={{ name: "Ada Lovelace", email: "ada@evaui.dev" }}
        />
        <main className="flex h-full min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center gap-2 px-5 pt-6 lg:px-10 lg:pt-5">
            <SidebarTrigger className="-ml-2 lg:hidden" />
            <motion.h1
              key={activeId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="truncate font-semibold text-[28px] text-stone-900 tracking-tight lg:text-4xl dark:text-stone-100"
            >
              {dark} <span className="text-stone-400 dark:text-stone-500">{gray}</span>
            </motion.h1>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-16 lg:px-10">
            <div className="w-full max-w-2xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeId}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeId === "product-dashboard" ? (
                    <>
                      <OverviewCard />
                      <ActivityCard />
                    </>
                  ) : (
                    <SectionCard title={entry?.item.label ?? activeId} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

/* ─────────────── shell 2: rail sidebar (original v2 app) ────────────────── */

const SKELETON_ROWS = [72, 34, 58, 42, 66, 28, 50, 38];

/** The rail + panel sidebar exactly as its original standalone app frames it. */
export function SidebarV2AppShell() {
  const [items, setItems] = useState<SidebarRailItem[]>(defaultSidebarItems);
  const [selection, setSelection] = useState({ railId: "opportunities", itemId: "all" });

  const allRailItems = [...items, ...defaultSidebarFooterItems];
  const activeRail = allRailItems.find((rail) => rail.id === selection.railId);
  const activeItem = activeRail?.panel?.sections
    .flatMap((section) => section.items)
    .find((item) => item.id === selection.itemId);

  const handleRailSelect = (railId: string) => {
    const rail = allRailItems.find((item) => item.id === railId);
    const firstItem = rail?.panel?.sections[0]?.items[0];
    setSelection((prev) =>
      prev.railId === railId ? prev : { railId, itemId: firstItem ? firstItem.id : "" }
    );
  };

  const handleAddClick = (railId: string, sectionId: string) => {
    setItems((prev) =>
      prev.map((rail) => {
        if (rail.id !== railId || !rail.panel) return rail;
        return {
          ...rail,
          panel: {
            ...rail.panel,
            sections: rail.panel.sections.map((section) => {
              if (section.id !== sectionId) return section;
              const noun = section.addLabel?.replace(/^Add\s+/i, "") ?? "Item";
              const label = `${noun} ${section.items.length + 1}`;
              return {
                ...section,
                items: [
                  ...section.items,
                  {
                    id: `${sectionId}-${Date.now()}`,
                    label,
                    icon: <HugeiconsIcon icon={RecordIcon} strokeWidth={1.8} />,
                    count: 0,
                  },
                ],
              };
            }),
          },
        };
      })
    );
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-white dark:bg-neutral-950 [&>div:first-child]:!flex">
      <RailSidebar
        items={items}
        footerItems={defaultSidebarFooterItems}
        defaultRailId="opportunities"
        defaultItemId="all"
        showThemeToggle={false}
        showMobileTrigger={false}
        onRailSelect={handleRailSelect}
        onItemSelect={(railId, itemId) => setSelection({ railId, itemId })}
        onAddClick={handleAddClick}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-neutral-900/8 border-b pr-4 pl-6 sm:pr-6 dark:border-white/8">
          <span className="font-medium text-neutral-400 text-sm dark:text-neutral-500">
            {activeRail?.label ?? "—"}
          </span>
          {activeItem && (
            <>
              <span className="text-neutral-300 dark:text-neutral-600">/</span>
              <span className="font-semibold text-neutral-900 text-sm dark:text-neutral-100">
                {activeItem.label}
              </span>
            </>
          )}
          <span className="ml-auto size-7 rounded-full bg-linear-to-br from-neutral-300 to-neutral-400 dark:from-neutral-600 dark:to-neutral-700" />
        </header>
        <motion.div
          key={`${selection.railId}-${selection.itemId}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 overflow-y-auto p-4 sm:p-6"
        >
          <div className="mb-8 h-4 w-32 animate-pulse rounded-full bg-neutral-100 dark:bg-neutral-800" />
          <div className="space-y-5">
            {SKELETON_ROWS.map((width, index) => (
              <div
                key={width}
                className="h-3.5 animate-pulse rounded-full bg-neutral-100 dark:bg-neutral-800"
                style={{ width: `${width}%`, animationDelay: `${index * 120}ms` }}
              />
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}

/* ──────────────────────────────── exports ───────────────────────────────── */

export function SidebarDemo() {
  return (
    <FullscreenFrame title="Sidebar">
      <SidebarAppShell />
    </FullscreenFrame>
  );
}

export function SidebarV2Demo() {
  return (
    <FullscreenFrame title="Rail Sidebar">
      <SidebarV2AppShell />
    </FullscreenFrame>
  );
}
