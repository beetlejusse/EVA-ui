"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type Transition,
  type Variants,
} from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AnalyticsUpIcon,
  ArchiveIcon,
  Briefcase01Icon,
  Cancel01Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  ComputerIcon,
  CreditCardIcon,
  DashboardSpeed02Icon,
  DashedLineCircleIcon,
  File01Icon,
  Home01Icon,
  InboxIcon,
  Layers01Icon,
  MagicWand01Icon,
  Megaphone01Icon,
  Menu01Icon,
  Moon02Icon,
  Notification03Icon,
  PercentCircleIcon,
  PlusSignIcon,
  PuzzleIcon,
  RecordIcon,
  Settings01Icon,
  Settings02Icon,
  SidebarLeftIcon,
  StarIcon,
  Sun03Icon,
  Target02Icon,
  TaskDone01Icon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";

export type Theme = "light" | "dark" | "system";

const THEME_STORAGE_KEY = "sidebar-theme";

type ThemeContextValue = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

export function ThemeScript() {
  const script = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}")||"light";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
}) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme);
  const [resolvedTheme, setResolvedTheme] = React.useState<"light" | "dark">(
    defaultTheme === "dark" ? "dark" : "light",
  );

  React.useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      setThemeState(stored);
    }
  }, []);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      setResolvedTheme(dark ? "dark" : "light");
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  const setTheme = React.useCallback((next: Theme) => {
    localStorage.setItem(THEME_STORAGE_KEY, next);
    setThemeState(next);
  }, []);

  const value = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export interface SidebarPanelItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export interface SidebarPanelSection {
  id: string;
  label?: string;
  addLabel?: string;
  items: SidebarPanelItem[];
}

export interface SidebarPanelData {
  title: string;
  sections: SidebarPanelSection[];
}

export interface SidebarRailItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  panel?: SidebarPanelData;
}

export interface SidebarProps {
  items?: SidebarRailItem[];
  footerItems?: SidebarRailItem[];
  logo?: React.ReactNode;
  defaultRailId?: string;
  defaultItemId?: string;
  showThemeToggle?: boolean;
  collapsible?: boolean;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  showMobileTrigger?: boolean;
  onRailSelect?: (railId: string) => void;
  onItemSelect?: (railId: string, itemId: string) => void;
  onAddClick?: (railId: string, sectionId: string) => void;
  className?: string;
}

/* ----------------------------------------------------------------------------
 * Default (demo) data — mirrors the reference design
 * ------------------------------------------------------------------------- */

function icon(source: typeof Home01Icon) {
  return <HugeiconsIcon icon={source} strokeWidth={1.8} />;
}

export const defaultSidebarItems: SidebarRailItem[] = [
  {
    id: "home",
    label: "Home",
    icon: icon(Home01Icon),
    panel: {
      title: "Home",
      sections: [
        {
          id: "views",
          items: [
            { id: "overview", label: "Overview", icon: icon(DashboardSpeed02Icon) },
            { id: "inbox", label: "Inbox", icon: icon(InboxIcon), count: 12 },
            { id: "starred", label: "Starred", icon: icon(StarIcon), count: 3 },
          ],
        },
        {
          id: "recent",
          label: "Recent",
          items: [
            { id: "q3-pipeline", label: "Q3 Pipeline Review", icon: icon(File01Icon) },
            { id: "onboarding", label: "Onboarding Flow", icon: icon(File01Icon) },
            { id: "brand-refresh", label: "Brand Refresh", icon: icon(File01Icon) },
          ],
        },
      ],
    },
  },
  {
    id: "insights",
    label: "Insights",
    icon: icon(AnalyticsUpIcon),
    panel: {
      title: "Insights",
      sections: [
        {
          id: "views",
          items: [
            { id: "reports", label: "Reports", icon: icon(ChartLineData01Icon), count: 8 },
            { id: "trends", label: "Trends", icon: icon(AnalyticsUpIcon) },
          ],
        },
        {
          id: "dashboards",
          label: "Dashboards",
          addLabel: "Add Dashboard",
          items: [
            { id: "revenue", label: "Revenue", icon: icon(PercentCircleIcon), count: 2 },
            { id: "pipeline", label: "Pipeline", icon: icon(Layers01Icon), count: 5 },
            { id: "retention", label: "Retention", icon: icon(UserMultipleIcon), count: 1 },
          ],
        },
      ],
    },
  },
  {
    id: "opportunities",
    label: "Opportunities",
    icon: icon(Target02Icon),
    panel: {
      title: "Opportunities",
      sections: [
        {
          id: "views",
          items: [
            { id: "all", label: "All", icon: icon(TaskDone01Icon), count: 4 },
            { id: "archived", label: "Archived", icon: icon(ArchiveIcon), count: 0 },
          ],
        },
        {
          id: "status",
          label: "Status",
          addLabel: "Add Status",
          items: [
            { id: "new", label: "New", icon: icon(RecordIcon), count: 5 },
            { id: "open", label: "Open", icon: icon(DashedLineCircleIcon), count: 2 },
            { id: "solved", label: "Solved", icon: icon(CheckmarkCircle02Icon), count: 1 },
          ],
        },
        {
          id: "group",
          label: "Group",
          addLabel: "Add Group",
          items: [
            { id: "marketing", label: "Marketing", icon: icon(Megaphone01Icon), count: 3 },
            { id: "sales", label: "Sales", icon: icon(PercentCircleIcon), count: 1 },
            { id: "design", label: "Design", icon: icon(MagicWand01Icon), count: 4 },
          ],
        },
      ],
    },
  },
  {
    id: "workspace",
    label: "Workspace",
    icon: icon(Briefcase01Icon),
    panel: {
      title: "Workspace",
      sections: [
        {
          id: "views",
          items: [
            { id: "inbox", label: "Inbox", icon: icon(InboxIcon), count: 6 },
            { id: "documents", label: "Documents", icon: icon(File01Icon), count: 24 },
          ],
        },
        {
          id: "teams",
          label: "Teams",
          addLabel: "Add Team",
          items: [
            { id: "engineering", label: "Engineering", icon: icon(PuzzleIcon), count: 9 },
            { id: "product", label: "Product", icon: icon(Layers01Icon), count: 4 },
            { id: "people", label: "People", icon: icon(UserMultipleIcon), count: 7 },
          ],
        },
      ],
    },
  },
];

export const defaultSidebarFooterItems: SidebarRailItem[] = [
  {
    id: "settings",
    label: "Settings",
    icon: icon(Settings01Icon),
    panel: {
      title: "Settings",
      sections: [
        {
          id: "workspace-settings",
          items: [
            { id: "general", label: "General", icon: icon(Settings02Icon) },
            { id: "notifications", label: "Notifications", icon: icon(Notification03Icon) },
            { id: "members", label: "Members", icon: icon(UserMultipleIcon), count: 12 },
            { id: "billing", label: "Billing", icon: icon(CreditCardIcon) },
            { id: "integrations", label: "Integrations", icon: icon(PuzzleIcon), count: 4 },
          ],
        },
      ],
    },
  },
];

export function SidebarLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
      <path d="M3 3h8.4v8.4H3z" />
      <path d="M12.6 11.4V3l8.4 8.4z" />
      <path d="M11.4 12.6V21L3 12.6z" />
      <path d="M12.6 12.6H21V21h-8.4z" />
    </svg>
  );
}

const springSnappy: Transition = { type: "spring", stiffness: 480, damping: 36 };
const springPanel: Transition = { type: "spring", stiffness: 300, damping: 32 };

const panelSwap: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.02 } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15, ease: "easeIn" } },
};

const panelEntry: Variants = {
  hidden: { opacity: 0, y: 10, filter: "blur(2px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 520, damping: 38 },
  },
};

const PANEL_WIDTH = 260;

const PANEL_CLAMP = "max-w-[calc(100dvw-120px)]";

function useMediaQuery(query: string) {
  const [matches, setMatches] = React.useState(false);
  React.useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

function Tooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg ring-1 ring-white/10 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-hover:delay-300 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 dark:bg-neutral-100 dark:text-neutral-900 dark:ring-black/10"
    >
      {label}
    </span>
  );
}

function RailButton({
  label,
  active,
  pillLayoutId,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  pillLayoutId?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "group relative flex size-11 shrink-0 items-center justify-center rounded-xl outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-white/40",
        active ? "text-white" : "text-neutral-500 hover:text-white",
      )}
    >
      {active && pillLayoutId && (
        <motion.span
          layoutId={pillLayoutId}
          transition={springSnappy}
          className="absolute inset-0 rounded-xl bg-white/12 ring-1 ring-white/5"
        />
      )}
      <span className="relative z-10 transition-transform duration-200 ease-out group-hover:scale-110 group-active:scale-90 [&_svg]:size-5">
        {children}
      </span>
      <Tooltip label={label} />
    </button>
  );
}

function CountBadge({ value, emphasized }: { value: number; emphasized: boolean }) {
  return (
    <span
      className={cn(
        "relative z-10 min-w-4 overflow-hidden text-right text-xs tabular-nums transition-colors duration-200",
        emphasized
          ? "text-neutral-500 dark:text-neutral-300"
          : "text-neutral-400 dark:text-neutral-500",
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          className="inline-block"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={springSnappy}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function PanelItemButton({
  item,
  selected,
  pillLayoutId,
  onClick,
}: {
  item: SidebarPanelItem;
  selected: boolean;
  pillLayoutId: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      layout
      variants={panelEntry}
      onClick={onClick}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "group relative flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:focus-visible:ring-white/30",
        selected
          ? "text-neutral-900 dark:text-white"
          : "text-neutral-600 hover:bg-neutral-900/4 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white",
      )}
    >
      {selected && (
        <motion.span
          layoutId={pillLayoutId}
          transition={springSnappy}
          className="absolute inset-0 rounded-lg bg-neutral-900/6 dark:bg-white/10"
        />
      )}
      {item.icon && (
        <span
          className={cn(
            "relative z-10 shrink-0 transition-colors duration-150 [&_svg]:size-4",
            selected
              ? "text-neutral-800 dark:text-neutral-100"
              : "text-neutral-500 group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-300",
          )}
        >
          {item.icon}
        </span>
      )}
      <span className="relative z-10 flex-1 truncate text-left">{item.label}</span>
      {typeof item.count === "number" && (
        <CountBadge value={item.count} emphasized={selected} />
      )}
    </motion.button>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      layout
      variants={panelEntry}
      onClick={onClick}
      className="group flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-neutral-400 outline-none transition-colors duration-150 hover:bg-neutral-900/4 hover:text-neutral-700 focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:text-neutral-500 dark:hover:bg-white/5 dark:hover:text-neutral-300 dark:focus-visible:ring-white/30"
    >
      <span className="shrink-0 transition-transform duration-300 ease-out group-hover:rotate-90 [&_svg]:size-4">
        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
      </span>
      <span className="truncate">{label}</span>
    </motion.button>
  );
}

function ThemeToggle() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) return null;
  const { theme, setTheme } = ctx;

  const next: Theme = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const source =
    theme === "light" ? Sun03Icon : theme === "dark" ? Moon02Icon : ComputerIcon;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${theme}. Switch to ${next}.`}
      className="group relative flex size-11 shrink-0 items-center justify-center rounded-xl text-neutral-500 outline-none transition-colors duration-200 hover:text-white focus-visible:ring-2 focus-visible:ring-white/40"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative z-10 [&_svg]:size-5"
        >
          <HugeiconsIcon icon={source} strokeWidth={1.8} />
        </motion.span>
      </AnimatePresence>
      <Tooltip label={`Theme: ${theme}`} />
    </button>
  );
}

interface SidebarCoreProps {
  variant: "static" | "drawer";
  layoutScope: string;
  items: SidebarRailItem[];
  footerItems: SidebarRailItem[];
  logo: React.ReactNode;
  activeRail?: SidebarRailItem;
  selectedItemId?: string;
  collapsed: boolean;
  collapsible: boolean;
  showThemeToggle: boolean;
  onRailClick: (railId: string) => void;
  onItemClick: (railId: string, itemId: string) => void;
  onAddClick?: (railId: string, sectionId: string) => void;
  onToggleCollapse: () => void;
}

function SidebarCore({
  variant,
  layoutScope,
  items,
  footerItems,
  logo,
  activeRail,
  selectedItemId,
  collapsed,
  collapsible,
  showThemeToggle,
  onRailClick,
  onItemClick,
  onAddClick,
  onToggleCollapse,
}: SidebarCoreProps) {
  const panel = activeRail?.panel;
  const panelOpen = Boolean(panel) && (variant === "drawer" || !collapsed);

  return (
    <div className="flex h-full min-h-0 text-sm">
      <nav
        aria-label="Primary"
        className="relative z-10 flex w-16 shrink-0 flex-col items-center bg-neutral-900 py-4 dark:bg-neutral-950"
      >
        <div className="flex h-11 shrink-0 items-center justify-center text-white">
          {logo}
        </div>

        <div
          className={cn(
            "min-h-0 w-full flex-1",
            variant === "drawer" && "overflow-y-auto",
          )}
        >
          <div className="flex min-h-full flex-col items-center justify-center gap-1.5 py-2">
            {items.map((item) => (
              <RailButton
                key={item.id}
                label={item.label}
                active={item.id === activeRail?.id}
                pillLayoutId={`${layoutScope}-rail-pill`}
                onClick={() => onRailClick(item.id)}
              >
                {item.icon}
              </RailButton>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-center gap-1.5">
          {footerItems.map((item) => (
            <RailButton
              key={item.id}
              label={item.label}
              active={item.id === activeRail?.id}
              pillLayoutId={`${layoutScope}-rail-pill`}
              onClick={() => onRailClick(item.id)}
            >
              {item.icon}
            </RailButton>
          ))}
          {variant === "static" && collapsible && Boolean(panel) && (
            <RailButton
              label={collapsed ? "Expand panel" : "Collapse panel"}
              onClick={onToggleCollapse}
            >
              <motion.span
                animate={{ scaleX: collapsed ? -1 : 1 }}
                transition={springSnappy}
                className="flex [&_svg]:size-5"
              >
                <HugeiconsIcon icon={SidebarLeftIcon} strokeWidth={1.8} />
              </motion.span>
            </RailButton>
          )}
          {showThemeToggle && <ThemeToggle />}
        </div>
      </nav>

      <motion.div
        initial={false}
        animate={{ width: panelOpen ? PANEL_WIDTH : 0 }}
        transition={springPanel}
        className={cn(
          "relative h-full overflow-hidden bg-stone-100 dark:bg-neutral-900",
          PANEL_CLAMP,
        )}
      >
        <motion.div
          initial={false}
          animate={{ opacity: panelOpen ? 1 : 0 }}
          transition={{ duration: 0.18 }}
          style={{ width: PANEL_WIDTH }}
          className={cn(
            "flex h-full flex-col border-r border-neutral-900/8 dark:border-white/8",
            PANEL_CLAMP,
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {panel && activeRail && (
              <motion.div
                key={activeRail.id}
                variants={panelSwap}
                initial="hidden"
                animate="show"
                exit="exit"
                className="flex h-full min-h-0 flex-col px-3 pb-4 pt-6"
              >
                <motion.h2
                  variants={panelEntry}
                  className="px-2.5 pb-4 text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100"
                >
                  {panel.title}
                </motion.h2>

                <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
                  {panel.sections.map((section, index) => (
                    <React.Fragment key={section.id}>
                      {index > 0 && (
                        <motion.div
                          variants={panelEntry}
                          className="mx-2.5 my-3 h-px bg-neutral-900/7 dark:bg-white/8"
                        />
                      )}
                      {section.label && (
                        <motion.p
                          variants={panelEntry}
                          className="px-2.5 pb-1.5 pt-1 text-xs font-medium text-neutral-400 dark:text-neutral-500"
                        >
                          {section.label}
                        </motion.p>
                      )}
                      {section.items.map((item) => (
                        <PanelItemButton
                          key={item.id}
                          item={item}
                          selected={item.id === selectedItemId}
                          pillLayoutId={`${layoutScope}-panel-pill-${activeRail.id}`}
                          onClick={() => onItemClick(activeRail.id, item.id)}
                        />
                      ))}
                      {section.addLabel && (
                        <AddButton
                          label={section.addLabel}
                          onClick={() => onAddClick?.(activeRail.id, section.id)}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Sidebar({
  items = defaultSidebarItems,
  footerItems = defaultSidebarFooterItems,
  logo = <SidebarLogo />,
  defaultRailId,
  defaultItemId,
  showThemeToggle = true,
  collapsible = true,
  mobileOpen: mobileOpenProp,
  onMobileOpenChange,
  showMobileTrigger = true,
  onRailSelect,
  onItemSelect,
  onAddClick,
  className,
}: SidebarProps) {
  const uid = React.useId();
  const drawerId = `${uid}-drawer`;

  const allRailItems = React.useMemo(
    () => [...items, ...footerItems],
    [items, footerItems],
  );

  const initialRailId =
    defaultRailId ?? allRailItems.find((item) => item.panel)?.id ?? items[0]?.id;

  const [activeRailId, setActiveRailId] = React.useState<string | undefined>(
    initialRailId,
  );
  const [selection, setSelection] = React.useState<Record<string, string>>(() =>
    initialRailId && defaultItemId ? { [initialRailId]: defaultItemId } : {},
  );
  const [collapsed, setCollapsed] = React.useState(false);

  const [mobileOpenState, setMobileOpenState] = React.useState(false);
  const mobileOpen = mobileOpenProp ?? mobileOpenState;
  const setMobileOpen = React.useCallback(
    (open: boolean) => {
      setMobileOpenState(open);
      onMobileOpenChange?.(open);
    },
    [onMobileOpenChange],
  );

  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1023px)");
  React.useEffect(() => {
    setCollapsed(isTablet);
  }, [isTablet]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, setMobileOpen]);

  const activeRail = allRailItems.find((item) => item.id === activeRailId);
  const panel = activeRail?.panel;
  const selectedItemId =
    panel && activeRail
      ? (selection[activeRail.id] ?? panel.sections[0]?.items[0]?.id)
      : undefined;

  const handleRailClick = (railId: string) => {
    setActiveRailId(railId);
    onRailSelect?.(railId);
    const target = allRailItems.find((item) => item.id === railId);
    if (target?.panel && collapsed) setCollapsed(false);
  };

  const handleItemClick = (railId: string, itemId: string) => {
    setSelection((prev) => ({ ...prev, [railId]: itemId }));
    onItemSelect?.(railId, itemId);
  };

  const coreProps = {
    items,
    footerItems,
    logo,
    activeRail,
    selectedItemId,
    collapsible,
    showThemeToggle,
    onRailClick: handleRailClick,
    onAddClick,
    onToggleCollapse: () => setCollapsed((value) => !value),
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("hidden h-full min-h-0 shrink-0 md:flex", className)}>
        <SidebarCore
          {...coreProps}
          variant="static"
          layoutScope={`${uid}-static`}
          collapsed={collapsed}
          onItemClick={handleItemClick}
        />
      </div>

      {showMobileTrigger && (
        <AnimatePresence>
          {!mobileOpen && (
            <motion.button
              key="sidebar-trigger"
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls={drawerId}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileTap={{ scale: 0.9 }}
              className="fixed z-40 flex size-10 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-lg ring-1 ring-white/10 outline-none focus-visible:ring-2 focus-visible:ring-white/40 md:hidden dark:bg-neutral-100 dark:text-neutral-900 dark:ring-black/10"
              style={{
                top: "max(0.75rem, env(safe-area-inset-top))",
                left: "max(0.75rem, env(safe-area-inset-left))",
              }}
            >
              <HugeiconsIcon icon={Menu01Icon} strokeWidth={1.8} className="size-5" />
            </motion.button>
          )}
        </AnimatePresence>
      )}

      <div className="md:hidden">
        <AnimatePresence>
          {mobileOpen && (
            <React.Fragment key="sidebar-drawer">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
                aria-hidden="true"
              />
              <motion.div
                id={drawerId}
                role="dialog"
                aria-modal="true"
                aria-label="Navigation"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={springPanel}
                className="fixed inset-y-0 left-0 z-50 flex bg-neutral-900 shadow-2xl dark:bg-neutral-950"
                style={{
                  paddingTop: "env(safe-area-inset-top)",
                  paddingBottom: "env(safe-area-inset-bottom)",
                  paddingLeft: "env(safe-area-inset-left)",
                }}
              >
                <SidebarCore
                  {...coreProps}
                  variant="drawer"
                  layoutScope={`${uid}-drawer`}
                  collapsed={false}
                  onItemClick={(railId, itemId) => {
                    handleItemClick(railId, itemId);
                    setMobileOpen(false);
                  }}
                />
                <motion.button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1, transition: { delay: 0.15 } }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute left-full ml-3 flex size-10 items-center justify-center rounded-xl bg-white/90 text-neutral-900 shadow-lg ring-1 ring-black/10 outline-none backdrop-blur focus-visible:ring-2 focus-visible:ring-white dark:bg-neutral-800/90 dark:text-white dark:ring-white/10"
                  style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
                >
                  <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} className="size-5" />
                </motion.button>
              </motion.div>
            </React.Fragment>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default Sidebar;
