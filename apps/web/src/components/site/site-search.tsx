"use client";

import dynamic from "next/dynamic";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Search } from "@/components/icons";
import type { SearchIndex } from "@/lib/search-index";
import { cn } from "@/lib/utils";

// The palette (cmdk + dialog) is only downloaded the first time search opens.
const SearchPalette = dynamic(() => import("@/components/site/search-palette"), { ssr: false });

interface SearchContextValue extends SearchIndex {
  openSearch: () => void;
}

const SearchContext = createContext<SearchContextValue | null>(null);

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/**
 * Owns the site search: the palette itself, its open state, and the global
 * shortcuts (Cmd/Ctrl+K anywhere, or "/" when not typing in a field). Triggers
 * anywhere below it open the palette through `useSiteSearch`.
 */
export function SearchProvider({
  index,
  children,
}: {
  index: SearchIndex;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Stays true after the first open, so the dialog can play its exit animation.
  const [loaded, setLoaded] = useState(false);

  const openSearch = useCallback(() => {
    setLoaded(true);
    setOpen(true);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const combo = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (combo) {
        event.preventDefault();
        setLoaded(true);
        setOpen((current) => !current);
      } else if (slash && !isTypingTarget(event.target)) {
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openSearch]);

  const value = useMemo(() => ({ openSearch, ...index }), [openSearch, index]);

  return (
    <SearchContext.Provider value={value}>
      {children}
      {loaded ? <SearchPalette open={open} onOpenChange={setOpen} index={index} /> : null}
    </SearchContext.Provider>
  );
}

export function useSiteSearch(): SearchContextValue {
  const context = useContext(SearchContext);
  if (!context) throw new Error("useSiteSearch must be used within <SearchProvider>");
  return context;
}

/** "⌘K" on Apple platforms, "Ctrl K" elsewhere. Resolved after mount to avoid a hydration mismatch. */
function useShortcutLabel() {
  const [label, setLabel] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/i.test(navigator.platform)) setLabel("⌘K");
  }, []);
  return label;
}

interface SearchTriggerProps {
  /**
   * `field` looks like a search input and fills the space it is given (the
   * navbar's center). `icon` is a compact square button (mobile, hero header).
   */
  variant?: "field" | "icon";
  className?: string;
}

export function SearchTrigger({ variant = "field", className }: SearchTriggerProps) {
  const { openSearch } = useSiteSearch();
  const shortcut = useShortcutLabel();

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search"
        aria-keyshortcuts="Control+K Meta+K"
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-200 hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
          className
        )}
      >
        <Search className="size-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Search components, docs, and pages"
      aria-keyshortcuts="Control+K Meta+K"
      className={cn(
        "group flex h-full min-w-0 items-center gap-3 px-5 text-left text-muted-foreground outline-none transition-colors duration-200 hover:bg-accent/40 hover:text-foreground focus-visible:bg-accent/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
        className
      )}
    >
      <Search className="size-4 shrink-0" />
      <span className="truncate">Search</span>
      <kbd className="ml-auto shrink-0 rounded border border-border/80 bg-background/60 px-1.5 py-0.5 font-mono text-[0.62rem] text-muted-foreground tracking-normal transition-colors duration-200 group-hover:border-border group-hover:text-foreground">
        {shortcut}
      </kbd>
    </button>
  );
}
