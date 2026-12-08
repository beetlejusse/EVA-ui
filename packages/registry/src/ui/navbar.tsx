"use client";

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { gsap } from "gsap";
import * as React from "react";
import { cn } from "@/lib/utils";

export type NavbarLink = {
  /** unique id — also the React key */
  id: string;
  label: string;
  /** any icon from @hugeicons/core-free-icons; defaults to an up-right arrow */
  icon?: IconSvgElement;
  ariaLabel?: string;
  /** renders the row as a link target */
  href?: string;
  /** called on click — use for in-page scrolling, client routing, analytics */
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
};

export type NavbarGroup = {
  /** unique id — also the React key */
  id: string;
  label: string;
  /** card background (any CSS color) */
  bgColor: string;
  /** card foreground (any CSS color) */
  textColor: string;
  links: NavbarLink[];
};

export interface NavbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Brand mark — centered on desktop, leading edge on mobile. */
  logo?: React.ReactNode;
  logoHref?: string;
  /** Expandable menu content — one colored card per group. */
  groups?: NavbarGroup[];
  /** Trailing call-to-action slot, e.g. a `<Button>` or `<ShimmerButton>`. */
  cta?: React.ReactNode;
  /** Collapsed bar background. */
  baseColor?: string;
  /** Hamburger + logo color. */
  menuColor?: string;
  /** Height of the collapsed bar, in pixels. */
  barHeight?: number;
  /** Expanded height on desktop, in pixels. Mobile measures its content. */
  expandedHeight?: number;
  /** gsap ease for the expand/collapse timeline. */
  ease?: string;
  /** Notified whenever the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/* ────────────────────────────── default content ─────────────────────────── */

export const defaultNavbarGroups: NavbarGroup[] = [
  {
    id: "explore",
    label: "Explore",
    bgColor: "#132347",
    textColor: "#ffffff",
    links: [
      { id: "features", label: "Features", href: "#features" },
      { id: "how-it-works", label: "How it works", href: "#how-it-works" },
      { id: "pricing", label: "Pricing", href: "#pricing" },
    ],
  },
  {
    id: "product",
    label: "Product",
    bgColor: "#1f4fb4",
    textColor: "#ffffff",
    links: [
      { id: "docs", label: "Docs", href: "/docs" },
      { id: "changelog", label: "Changelog", href: "/changelog" },
      { id: "integrations", label: "Integrations", href: "/integrations" },
    ],
  },
  {
    id: "company",
    label: "Company",
    bgColor: "#5b6ef2",
    textColor: "#ffffff",
    links: [
      { id: "about", label: "About", href: "/about" },
      { id: "careers", label: "Careers", href: "/careers" },
      { id: "contact", label: "Contact", href: "/contact" },
    ],
  },
];

/* ──────────────────────────────── internals ─────────────────────────────── */

const MOBILE_QUERY = "(max-width: 768px)";
/** Bottom padding kept below the cards when measuring mobile height. */
const CONTENT_GUTTER = 16;

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ──────────────────────────────── component ─────────────────────────────── */

/**
 * A floating "card nav" for landing pages — a pill bar that expands into a row
 * (desktop) or stack (mobile) of colored cards, each grouping a set of links.
 *
 * The wrapper reserves exactly `barHeight` in the layout and the bar itself is
 * absolutely positioned inside it, so expanding overlays the page rather than
 * pushing content down. Position it yourself (`sticky`, or a `fixed` wrapper)
 * — the component stays layout-agnostic.
 *
 * Animated with gsap; collapses to zero-duration when the user prefers reduced
 * motion. Closes on Escape and on outside click.
 */
export function Navbar({
  logo,
  logoHref = "/",
  groups = defaultNavbarGroups,
  cta,
  baseColor = "#ffffff",
  menuColor = "#132347",
  barHeight = 60,
  expandedHeight = 244,
  ease = "power3.out",
  onOpenChange,
  className,
  ...props
}: NavbarProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  // Unique per instance — several navbars can coexist on one page (e.g. docs).
  const contentId = `${React.useId()}-navbar-content`;
  const navRef = React.useRef<HTMLElement | null>(null);
  const cardsRef = React.useRef<(HTMLDivElement | null)[]>([]);
  const tlRef = React.useRef<gsap.core.Timeline | null>(null);
  const onOpenChangeRef = React.useRef(onOpenChange);

  // Keep the latest callback reachable from the gsap event callbacks without
  // making it a timeline dependency.
  React.useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  /**
   * Desktop uses a fixed expanded height; mobile stacks its cards, so measure
   * the real content by briefly making it laid-out-but-hidden.
   */
  const calculateHeight = React.useCallback(() => {
    const navEl = navRef.current;
    if (!navEl) return expandedHeight;
    if (!window.matchMedia(MOBILE_QUERY).matches) return expandedHeight;

    const contentEl = navEl.querySelector<HTMLElement>("[data-navbar-content]");
    if (!contentEl) return expandedHeight;

    const prev = {
      visibility: contentEl.style.visibility,
      pointerEvents: contentEl.style.pointerEvents,
      position: contentEl.style.position,
      height: contentEl.style.height,
    };
    contentEl.style.visibility = "visible";
    contentEl.style.pointerEvents = "auto";
    contentEl.style.position = "static";
    contentEl.style.height = "auto";
    void contentEl.offsetHeight; // force reflow before reading
    const total = barHeight + contentEl.scrollHeight + CONTENT_GUTTER;
    Object.assign(contentEl.style, prev);
    return total;
  }, [barHeight, expandedHeight]);

  const buildTimeline = React.useCallback(() => {
    const navEl = navRef.current;
    if (!navEl) return null;

    const cards = cardsRef.current.filter((el): el is HTMLDivElement => el !== null);
    const duration = prefersReducedMotion() ? 0 : 0.4;

    gsap.set(navEl, { height: barHeight, overflow: "hidden" });
    gsap.set(cards, { y: 46, opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    tl.to(navEl, { height: calculateHeight, duration, ease });
    tl.to(
      cards,
      { y: 0, opacity: 1, duration, ease, stagger: duration ? 0.08 : 0 },
      duration ? "-=0.1" : 0
    );
    return tl;
  }, [barHeight, calculateHeight, ease]);

  React.useEffect(() => {
    tlRef.current = buildTimeline();
    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
    };
  }, [buildTimeline]);

  const open = React.useCallback(() => {
    const tl = tlRef.current;
    if (!tl) return;
    setIsOpen(true);
    onOpenChangeRef.current?.(true);
    tl.eventCallback("onReverseComplete", null);
    tl.play(0);
  }, []);

  const close = React.useCallback(() => {
    const tl = tlRef.current;
    if (!tl || tl.reversed() || tl.progress() === 0) return;
    tl.eventCallback("onReverseComplete", () => {
      setIsOpen(false);
      onOpenChangeRef.current?.(false);
    });
    tl.reverse();
  }, []);

  /**
   * Rebuild on resize so the measured mobile height and the desktop height stay
   * correct across breakpoint changes, preserving the current open state.
   */
  React.useEffect(() => {
    const handleResize = () => {
      tlRef.current?.kill();
      const next = buildTimeline();
      if (!next) return;
      if (isOpen) next.progress(1);
      tlRef.current = next;
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isOpen, buildTimeline]);

  /** Escape and outside clicks dismiss the menu, as with any nav popover. */
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, close]);

  const setCardRef = (index: number) => (el: HTMLDivElement | null) => {
    cardsRef.current[index] = el;
  };

  const brand = logo ?? (
    <>
      <span className="flex gap-2" aria-hidden="true">
        <span className="size-2 rounded-full bg-current" />
        <span className="size-2 rounded-full bg-orange-500" />
      </span>
      <span className="font-bold text-sm tracking-[0.2em]">BRAND</span>
    </>
  );

  return (
    <div
      data-slot="navbar"
      data-state={isOpen ? "open" : "closed"}
      className={cn("relative z-50 w-full max-w-208", className)}
      style={{ height: barHeight }}
      {...props}
    >
      <nav
        ref={navRef}
        aria-label="Main"
        className="absolute inset-x-0 top-0 block overflow-hidden rounded-2xl border border-black/10 shadow-lg shadow-black/5 backdrop-blur-xl will-change-[height]"
        style={{ height: barHeight, backgroundColor: baseColor }}
      >
        {/* collapsed bar — always visible, sits above the cards */}
        <div
          className="absolute inset-x-0 top-0 z-2 flex items-center justify-between px-3"
          style={{ height: barHeight }}
        >
          <button
            type="button"
            onClick={() => (isOpen ? close() : open())}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls={contentId}
            className="group order-2 flex h-full cursor-pointer flex-col items-center justify-center gap-1.5 px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 md:order-0"
            style={{ color: menuColor }}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-0.5 w-6.5 bg-current transition-[transform,opacity] duration-300 ease-out group-hover:opacity-70",
                isOpen && "translate-y-1 rotate-45"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "h-0.5 w-6.5 bg-current transition-[transform,opacity] duration-300 ease-out group-hover:opacity-70",
                isOpen && "-translate-y-1 -rotate-45"
              )}
            />
          </button>

          <a
            href={logoHref}
            className="order-1 flex items-center gap-3 md:-translate-x-1/2 md:-translate-y-1/2 md:absolute md:top-1/2 md:left-1/2 md:order-0"
            style={{ color: menuColor }}
          >
            {brand}
          </a>

          <div className="order-3 flex items-center gap-4 md:order-0">{cta}</div>
        </div>

        {/* expandable cards — `invisible` also takes them out of the tab order */}
        <div
          id={contentId}
          data-navbar-content
          className={cn(
            "absolute inset-x-0 bottom-0 z-1 flex flex-col items-stretch gap-2 p-2 md:flex-row md:items-end",
            isOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
          )}
          style={{ top: barHeight }}
        >
          {groups.map((group, index) => (
            <div
              key={group.id}
              ref={setCardRef(index)}
              className="flex min-h-17 min-w-0 flex-[1_1_auto] select-none flex-col gap-2 rounded-xl p-4 md:h-full md:min-h-0 md:flex-[1_1_0%]"
              style={{ backgroundColor: group.bgColor, color: group.textColor }}
            >
              <div className="font-medium text-[18px] tracking-[-0.5px] md:text-[20px]">
                {group.label}
              </div>
              <ul className="mt-auto flex flex-col gap-0.5">
                {group.links.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href ?? "#"}
                      aria-label={link.ariaLabel}
                      onClick={link.onClick}
                      className="inline-flex items-center gap-1.5 text-[15px] transition-opacity duration-300 hover:opacity-75 focus-visible:outline-none focus-visible:underline"
                    >
                      <HugeiconsIcon
                        icon={link.icon ?? ArrowUpRight01Icon}
                        size={16}
                        strokeWidth={2}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
