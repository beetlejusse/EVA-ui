"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type Transition,
  type Variants,
} from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Cancel01Icon,
  DashboardSquare01Icon,
  PackageIcon,
  SidebarLeft01Icon,
  SidebarLeftIcon,
  ShoppingBag02Icon,
  Wallet02Icon,
} from "@hugeicons/core-free-icons";

/* ────────────────────────────── public types ────────────────────────────── */

export type NavBadgeTone = "orange" | "green" | "neutral";

export type NavBadge = {
  label: string;
  /** preset color; ignored when `className` is given */
  tone?: NavBadgeTone;
  /** fully custom badge classes (background + text) */
  className?: string;
};

export type NavLink = {
  /** unique id — also what `onSelect` / `activeId` refer to */
  id: string;
  label: string;
  /** any icon from @hugeicons/core-free-icons */
  icon?: IconSvgElement;
  badge?: NavBadge;
  /** when set, the row renders as an <a> and navigates on click */
  href?: string;
};

export type NavGroup = {
  id: string;
  label: string;
  icon?: IconSvgElement;
  children: NavLink[];
};

export type NavItem = NavLink | NavGroup;

/** Signed-in user rendered as an avatar card at the bottom of the sidebar. */
export type SidebarUser = {
  name: string;
  email?: string;
  /** image url; falls back to initials derived from `name` */
  avatarUrl?: string;
  /** e.g. open an account menu or sign out */
  onClick?: () => void;
};

const isGroup = (item: NavItem): item is NavGroup => "children" in item;

/** Look up a link (and its parent group) by id — handy for page headings. */
export function findNavItem(
  items: NavItem[],
  id: string,
): { item: NavLink; group?: NavGroup } | null {
  for (const entry of items) {
    if (isGroup(entry)) {
      const child = entry.children.find((c) => c.id === id);
      if (child) return { item: child, group: entry };
    } else if (entry.id === id) {
      return { item: entry };
    }
  }
  return null;
}

export type SidebarProps = {
  /** nav content — falls back to the demo data below */
  items?: NavItem[];
  /** controlled active link id; omit to let the sidebar manage it */
  activeId?: string;
  /** initial active link id (uncontrolled mode) */
  defaultActiveId?: string;
  /** ids of the groups that start expanded */
  defaultOpenGroups?: string[];
  /** fires with the link id on every selection — wire routing here */
  onSelect?: (id: string) => void;
  /** brand mark at the top — falls back to the quartered-circle logo */
  logo?: React.ReactNode;
  /** signed-in user card pinned at the bottom (avatar + name + email) */
  user?: SidebarUser;
  /** custom slot pinned at the bottom — overrides `user` when both are set */
  footer?: React.ReactNode;
  /** allow collapsing to an icon rail on desktop (default true) */
  collapsible?: boolean;
  /** expanded width in px (default 272) */
  width?: number;
  /** rail width in px (default 76 — icons stay centered at this value) */
  railWidth?: number;
  /** accessible name for the nav landmark (default "Main") */
  label?: string;
  /** extra classes for the desktop <aside> */
  className?: string;
};

/* ─────────────────────────── fallback demo data ─────────────────────────── */

export const defaultNavItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: DashboardSquare01Icon },
  {
    id: "product",
    label: "Product",
    icon: PackageIcon,
    children: [
      { id: "product-dashboard", label: "Dashboard" },
      { id: "product-drafts", label: "Drafts", badge: { label: "2", tone: "orange" } },
      { id: "product-released", label: "Released" },
      { id: "product-comments", label: "Comments" },
      { id: "product-scheduled", label: "Scheduled", badge: { label: "8", tone: "green" } },
    ],
  },
  {
    id: "purchases",
    label: "Purchases",
    icon: ShoppingBag02Icon,
    children: [
      { id: "purchases-orders", label: "Orders" },
      { id: "purchases-refunds", label: "Refunds" },
    ],
  },
  { id: "wallet", label: "Wallet", icon: Wallet02Icon },
];

/* ──────────────────────────────── constants ─────────────────────────────── */

const spring: Transition = { type: "spring", stiffness: 400, damping: 36 };
const pillSpring: Transition = { type: "spring", stiffness: 450, damping: 38 };

const subListVariants: Variants = {
  open: {
    height: "auto",
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 320,
      damping: 36,
      staggerChildren: 0.045,
      delayChildren: 0.03,
    },
  },
  collapsed: {
    height: 0,
    opacity: 0,
    transition: { type: "spring", stiffness: 320, damping: 40 },
  },
};

const subItemVariants: Variants = {
  open: { opacity: 1, x: 0 },
  collapsed: { opacity: 0, x: -12 },
};

const badgeToneClasses: Record<NavBadgeTone, string> = {
  orange: "bg-[#fdc79c] text-[#452a12] dark:bg-[#4a2c10] dark:text-[#fdc79c]",
  green: "bg-[#cde9d4] text-[#173a24] dark:bg-[#16341f] dark:text-[#b7e4c3]",
  neutral: "bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-300",
};

const badgeDotClasses: Record<NavBadgeTone, string> = {
  orange: "bg-orange-400",
  green: "bg-emerald-500",
  neutral: "bg-stone-400",
};

/* ─────────────────────────────── context ────────────────────────────────── */

type SidebarContextValue = {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  mobileOpen: boolean;
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within <SidebarProvider>");
  return ctx;
}

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Close the mobile drawer on Escape and lock body scroll while it is open.
  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SidebarContext.Provider>
  );
}

/** Toggle button — collapses to a rail on desktop, opens the drawer on mobile. */
export function SidebarTrigger({ className = "" }: { className?: string }) {
  const { setCollapsed, setMobileOpen } = useSidebar();
  return (
    <motion.button
      type="button"
      aria-label="Toggle sidebar"
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        if (window.matchMedia("(min-width: 1024px)").matches) {
          setCollapsed((c) => !c);
        } else {
          setMobileOpen((o) => !o);
        }
      }}
      className={`grid size-9 shrink-0 place-items-center rounded-xl text-stone-500 outline-none transition-colors hover:bg-black/5 hover:text-stone-800 focus-visible:ring-2 focus-visible:ring-stone-400/60 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-stone-200 dark:focus-visible:ring-stone-500/60 ${className}`}
    >
      <HugeiconsIcon icon={SidebarLeftIcon} size={20} strokeWidth={1.5} />
    </motion.button>
  );
}

/* ─────────────────────────────── sidebar ────────────────────────────────── */

export function Sidebar({
  items = defaultNavItems,
  activeId: activeIdProp,
  defaultActiveId = "product-dashboard",
  defaultOpenGroups = ["product"],
  onSelect,
  logo,
  user,
  footer,
  collapsible = true,
  width = 272,
  railWidth = 76,
  label = "Main",
  className = "",
}: SidebarProps) {
  const ctx = useSidebar();
  const { setCollapsed, mobileOpen, setMobileOpen } = ctx;
  const collapsed = collapsible && ctx.collapsed;

  // Controlled when `activeId` is passed, uncontrolled otherwise.
  const [internalActiveId, setInternalActiveId] = React.useState(defaultActiveId);
  const activeId = activeIdProp ?? internalActiveId;
  const [openGroups, setOpenGroups] = React.useState<string[]>(defaultOpenGroups);

  const handleSelect = (id: string) => {
    if (activeIdProp === undefined) setInternalActiveId(id);
    setMobileOpen(false);
    onSelect?.(id);
  };

  const toggleGroup = (id: string) =>
    setOpenGroups((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));

  const navProps = {
    items,
    activeId,
    openGroups,
    onSelect: handleSelect,
    logo,
    user,
    footer,
    label,
  };

  return (
    <>
      {/* desktop */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? railWidth : width }}
        transition={spring}
        className={`sticky top-0 hidden h-dvh shrink-0 lg:block ${className}`}
      >
        <SidebarContent
          {...navProps}
          collapsed={collapsed}
          toggleIcon={
            collapsible ? (
              <HugeiconsIcon
                icon={collapsed ? SidebarLeftIcon : SidebarLeft01Icon}
                size={18}
                strokeWidth={1.5}
              />
            ) : null
          }
          onToggle={() => setCollapsed((c) => !c)}
          onGroupClick={(id) => {
            if (collapsed) {
              setCollapsed(false);
              setOpenGroups((g) => (g.includes(id) ? g : [...g, id]));
            } else {
              toggleGroup(id);
            }
          }}
        />
      </motion.aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-stone-950/25 backdrop-blur-[2px] lg:hidden"
          />
        )}
        {mobileOpen && (
          <motion.aside
            key="sidebar-drawer"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
            style={{ width: Math.max(width, 290) }}
            className="fixed inset-y-0 left-0 z-50 rounded-r-3xl bg-[#f0eeeb] shadow-2xl lg:hidden dark:bg-[#1b1917]"
          >
            <SidebarContent
              {...navProps}
              collapsed={false}
              toggleIcon={<HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.5} />}
              onToggle={() => setMobileOpen(false)}
              onGroupClick={toggleGroup}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────────────────────────── inner pieces ─────────────────────────────── */

type SidebarContentProps = {
  items: NavItem[];
  activeId: string;
  openGroups: string[];
  collapsed: boolean;
  logo?: React.ReactNode;
  user?: SidebarUser;
  footer?: React.ReactNode;
  label: string;
  toggleIcon: React.ReactNode;
  onToggle: () => void;
  onGroupClick: (id: string) => void;
  onSelect: (id: string) => void;
};

function SidebarContent({
  items,
  activeId,
  openGroups,
  collapsed,
  logo,
  user,
  footer,
  label,
  toggleIcon,
  onToggle,
  onGroupClick,
  onSelect,
}: SidebarContentProps) {
  // Unique per instance so the desktop and mobile sidebars never share a pill.
  const pillId = React.useId();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={`flex pt-5 ${
          collapsed ? "flex-col items-center gap-4" : "flex-row items-center justify-between pl-6 pr-4"
        }`}
      >
        <motion.div layout transition={spring}>
          {logo ?? <SidebarLogo />}
        </motion.div>
        {toggleIcon && (
          <motion.button
            layout
            type="button"
            aria-label="Toggle sidebar"
            whileTap={{ scale: 0.88 }}
            transition={spring}
            onClick={onToggle}
            className="grid size-8 place-items-center rounded-lg text-stone-400 outline-none transition-colors hover:bg-black/5 hover:text-stone-700 focus-visible:ring-2 focus-visible:ring-stone-400/60 dark:text-stone-500 dark:hover:bg-white/10 dark:hover:text-stone-300 dark:focus-visible:ring-stone-500/60"
          >
            {toggleIcon}
          </motion.button>
        )}
      </div>

      <nav
        aria-label={label}
        className={`mt-7 flex-1 px-4 pb-4 ${collapsed ? "overflow-visible" : "overflow-y-auto"}`}
      >
        <ul className="flex flex-col gap-1">
          {items.map((item) =>
            isGroup(item) ? (
              <GroupItem
                key={item.id}
                item={item}
                collapsed={collapsed}
                open={openGroups.includes(item.id) && !collapsed}
                activeId={activeId}
                pillId={pillId}
                onGroupClick={onGroupClick}
                onSelect={onSelect}
              />
            ) : (
              <LeafItem
                key={item.id}
                item={item}
                collapsed={collapsed}
                active={activeId === item.id}
                pillId={pillId}
                onSelect={onSelect}
              />
            ),
          )}
        </ul>
      </nav>

      {(footer || user) && (
        <div className="shrink-0 px-4 pb-5">
          {footer ?? <UserFooter user={user!} collapsed={collapsed} />}
        </div>
      )}
    </div>
  );
}

/** Built-in avatar card for the `user` prop (initials fallback, rail-aware). */
function UserFooter({ user, collapsed }: { user: SidebarUser; collapsed: boolean }) {
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="group/item relative">
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={user.onClick}
        className="flex w-full items-center gap-3 overflow-hidden rounded-xl px-1.5 py-1.5 text-left outline-none transition-colors hover:bg-black/[0.04] focus-visible:ring-2 focus-visible:ring-stone-400/60 dark:hover:bg-white/[0.06] dark:focus-visible:ring-stone-500/60"
      >
        <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-stone-800 text-xs font-semibold text-white dark:bg-stone-200 dark:text-stone-900">
          {user.avatarUrl ? (
            // plain <img> keeps the component framework-agnostic
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatarUrl} alt={user.name} className="size-full object-cover" />
          ) : (
            initials
          )}
        </span>
        <motion.span
          animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
          transition={{ duration: 0.18 }}
          className="min-w-0 flex-1"
        >
          <span className="block truncate text-sm font-medium text-stone-900 dark:text-stone-100">
            {user.name}
          </span>
          {user.email && (
            <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
              {user.email}
            </span>
          )}
        </motion.span>
      </motion.button>
      {collapsed && <Tooltip label={user.name} />}
    </div>
  );
}

/** Renders a nav row as <a> when `href` is set, otherwise as <button>. */
function RowElement({
  href,
  onClick,
  className,
  ariaCurrent,
  children,
}: {
  href?: string;
  onClick: () => void;
  className: string;
  ariaCurrent?: "page";
  children: React.ReactNode;
}) {
  if (href) {
    return (
      <motion.a
        href={href}
        whileTap={{ scale: 0.97 }}
        onClick={onClick}
        aria-current={ariaCurrent}
        className={className}
      >
        {children}
      </motion.a>
    );
  }
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      aria-current={ariaCurrent}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/** Top-level link row. */
function LeafItem({
  item,
  collapsed,
  active,
  pillId,
  onSelect,
}: {
  item: NavLink;
  collapsed: boolean;
  active: boolean;
  pillId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <li className="group/item relative">
      <RowElement
        href={item.href}
        onClick={() => onSelect(item.id)}
        ariaCurrent={active ? "page" : undefined}
        className={`relative flex h-10 w-full items-center gap-3 overflow-hidden rounded-xl px-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-stone-400/60 dark:focus-visible:ring-stone-500/60 ${
          active
            ? "text-stone-900 dark:text-stone-100"
            : "text-stone-600 hover:bg-black/[0.04] hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/[0.06] dark:hover:text-stone-100"
        }`}
      >
        {active && <ActivePill pillId={pillId} />}
        {item.icon && (
          <span className="relative z-10 shrink-0">
            <HugeiconsIcon icon={item.icon} size={20} strokeWidth={1.5} />
            {item.badge && (
              <motion.span
                initial={false}
                animate={{ scale: collapsed ? 1 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 26 }}
                className={`absolute -right-0.5 -top-0.5 size-2 rounded-full ${
                  badgeDotClasses[item.badge.tone ?? "neutral"]
                }`}
              />
            )}
          </span>
        )}
        <motion.span
          animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
          transition={{ duration: 0.18 }}
          className="relative z-10 flex-1 truncate whitespace-nowrap text-[15px] font-medium"
        >
          {item.label}
        </motion.span>
        {item.badge && !collapsed && <Badge badge={item.badge} className="relative z-10" />}
      </RowElement>
      {collapsed && <Tooltip label={item.label} />}
    </li>
  );
}

/** Collapsible group row + its animated sub-list. */
function GroupItem({
  item,
  collapsed,
  open,
  activeId,
  pillId,
  onGroupClick,
  onSelect,
}: {
  item: NavGroup;
  collapsed: boolean;
  open: boolean;
  activeId: string;
  pillId: string;
  onGroupClick: (id: string) => void;
  onSelect: (id: string) => void;
}) {
  const childActive = item.children.some((c) => c.id === activeId);
  // When the active child is hidden (group closed / rail mode) the pill
  // glides up onto the group row instead of vanishing.
  const showPillHere = childActive && !open;
  const dotBadge = item.children.find((c) => c.badge)?.badge;

  return (
    <li className="group/item relative">
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => onGroupClick(item.id)}
        aria-expanded={open}
        className={`relative flex h-10 w-full items-center gap-3 overflow-hidden rounded-xl px-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-stone-400/60 dark:focus-visible:ring-stone-500/60 ${
          showPillHere
            ? "text-stone-900 dark:text-stone-100"
            : "text-stone-600 hover:bg-black/[0.04] hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/[0.06] dark:hover:text-stone-100"
        }`}
      >
        {showPillHere && <ActivePill pillId={pillId} />}
        {item.icon && (
          <span className="relative z-10 shrink-0">
            <HugeiconsIcon icon={item.icon} size={20} strokeWidth={1.5} />
            {dotBadge && (
              <motion.span
                initial={false}
                animate={{ scale: collapsed ? 1 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 26 }}
                className={`absolute -right-0.5 -top-0.5 size-2 rounded-full ${
                  badgeDotClasses[dotBadge.tone ?? "neutral"]
                }`}
              />
            )}
          </span>
        )}
        <motion.span
          animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
          transition={{ duration: 0.18 }}
          className="relative z-10 flex-1 truncate whitespace-nowrap text-[15px] font-medium"
        >
          {item.label}
        </motion.span>
        <motion.span
          animate={{ rotate: open ? 180 : 0, opacity: collapsed ? 0 : 1 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 text-stone-400 dark:text-stone-500"
        >
          <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={2} />
        </motion.span>
      </motion.button>
      {collapsed && <Tooltip label={item.label} />}

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            key="sublist"
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={subListVariants}
            className="overflow-hidden"
          >
            {item.children.map((child, idx) => (
              <SubItem
                key={child.id}
                item={child}
                active={activeId === child.id}
                isLast={idx === item.children.length - 1}
                pillId={pillId}
                onSelect={onSelect}
              />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}

/** Indented child link with tree connector lines. */
function SubItem({
  item,
  active,
  isLast,
  pillId,
  onSelect,
}: {
  item: NavLink;
  active: boolean;
  isLast: boolean;
  pillId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <motion.li
      variants={subItemVariants}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="relative"
    >
      {/* tree connector: curve into this row, line continuing to the next */}
      {!isLast && (
        <span
          aria-hidden
          className="absolute left-[21px] top-0 h-full w-px bg-stone-300/80 dark:bg-stone-600/50"
        />
      )}
      <span
        aria-hidden
        className="absolute left-[21px] top-0 h-6 w-[11px] rounded-bl-[10px] border-b border-l border-stone-300/80 dark:border-stone-600/50"
      />
      <RowElement
        href={item.href}
        onClick={() => onSelect(item.id)}
        ariaCurrent={active ? "page" : undefined}
        className={`relative ml-8 mt-1 flex h-10 w-[calc(100%-2rem)] items-center gap-3 rounded-xl px-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-stone-400/60 dark:focus-visible:ring-stone-500/60 ${
          active
            ? "text-stone-900 dark:text-stone-100"
            : "text-stone-500 hover:bg-black/[0.04] hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/[0.06] dark:hover:text-stone-100"
        }`}
      >
        {active && <ActivePill pillId={pillId} />}
        <span className="relative z-10 flex-1 truncate text-[15px] font-medium">{item.label}</span>
        {item.badge && <Badge badge={item.badge} className="relative z-10" />}
      </RowElement>
    </motion.li>
  );
}

/** Shared-layout white card that glides between active rows. */
function ActivePill({ pillId }: { pillId: string }) {
  return (
    <motion.span
      layoutId={pillId}
      transition={pillSpring}
      className="absolute inset-0 rounded-xl bg-white shadow-[0_1px_2px_rgba(28,25,23,0.05),0_3px_10px_-2px_rgba(28,25,23,0.08)] dark:bg-[#2b2826] dark:ring-1 dark:ring-white/[0.07]"
    />
  );
}

function Badge({ badge, className = "" }: { badge: NavBadge; className?: string }) {
  const tone = badge.className ?? badgeToneClasses[badge.tone ?? "neutral"];
  return (
    <motion.span
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 24 }}
      className={`grid h-[26px] min-w-[26px] place-items-center rounded-lg px-1.5 text-xs font-semibold tabular-nums ${tone} ${className}`}
    >
      {badge.label}
    </motion.span>
  );
}

/** Rail-mode tooltip, revealed on row hover. */
function Tooltip({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover/item:translate-x-0 group-hover/item:opacity-100 dark:bg-stone-100 dark:text-stone-900">
      {label}
    </span>
  );
}

/** Default brand mark: quartered circle, spins a quarter turn on hover. */
export function SidebarLogo() {
  return (
    <motion.div
      whileHover={{ rotate: 90 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      aria-hidden
      className="grid size-9 shrink-0 grid-cols-2 grid-rows-2 gap-[3px]"
    >
      <span className="rounded-[3px] rounded-tl-full bg-stone-800 dark:bg-stone-200" />
      <span className="rounded-[3px] rounded-tr-full bg-stone-800 dark:bg-stone-200" />
      <span className="rounded-[3px] rounded-bl-full bg-stone-800 dark:bg-stone-200" />
      <span className="rounded-[3px] rounded-br-full bg-stone-800 dark:bg-stone-200" />
    </motion.div>
  );
}
