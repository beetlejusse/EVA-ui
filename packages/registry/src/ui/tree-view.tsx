"use client";

import {
  ArrowRight01Icon,
  File02Icon,
  Folder01Icon,
  Folder02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

/** Milliseconds between keys before type-ahead starts a new word. */
const TYPING = 600;

export interface TreeItem {
  /** Identifies the item. Unique in the whole tree. */
  id: string;
  /** Its name: shown, read by assistive tech, and matched by type-ahead. */
  label: string;
  /** Replaces the folder or file icon. */
  icon?: React.ReactNode;
  /** Items inside. An empty list is an empty folder. */
  children?: TreeItem[];
  /** Dim the item. It can be reached, but not opened or selected. */
  disabled?: boolean;
  /** Shown at the end of the row, for example a count or a status. */
  trailing?: React.ReactNode;
}

export interface TreeItemState {
  /** Depth, counted from 1. */
  level: number;
  /** Whether it can hold other items. */
  branch: boolean;
  expanded: boolean;
  selected: boolean;
}

export interface TreeViewProps
  extends Omit<React.HTMLAttributes<HTMLUListElement>, "children" | "onSelect"> {
  /** The hierarchy to show. */
  items: TreeItem[];
  /** Ids of the open items, when you control them. */
  expanded?: string[];
  /** Ids of the items open at first, when you do not. */
  defaultExpanded?: string[];
  /** Called with the ids of all open items. */
  onExpandedChange?: (expanded: string[]) => void;
  /** Id of the selected item, or null, when you control it. */
  selected?: string | null;
  /** Id of the item selected at first, when you do not. */
  defaultSelected?: string | null;
  /** Called with the id of the item a person selects. */
  onSelectedChange?: (selected: string) => void;
  /** Draws the inside of a row, in place of the icon and the label. */
  renderItem?: (item: TreeItem, state: TreeItemState) => React.ReactNode;
}

/** An item that can be seen, with what the keyboard needs to know about it. */
interface VisibleItem {
  item: TreeItem;
  parent: string | undefined;
}

function visibleItems(items: TreeItem[], open: Set<string>, parent?: string): VisibleItem[] {
  return items.flatMap((item) => [
    { item, parent },
    ...(item.children && open.has(item.id) ? visibleItems(item.children, open, item.id) : []),
  ]);
}

interface TreeContextValue {
  open: Set<string>;
  selected: string | null;
  /** The one item Tab stops at. */
  stop: string | undefined;
  /** False until the first paint is over, so it does not animate. */
  ready: boolean;
  nodes: React.RefObject<Map<string, HTMLLIElement>>;
  renderItem: TreeViewProps["renderItem"];
}

const TreeContext = React.createContext<TreeContextValue | null>(null);

/**
 * Opens and closes by its own height. The contents leave the page once it has
 * closed, or at once when nothing animates.
 */
function Branch({
  open,
  ready,
  children,
}: { open: boolean; ready: boolean; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [present, setPresent] = React.useState(open);
  if (open && !present) setPresent(true);

  React.useLayoutEffect(() => {
    const node = ref.current;
    if (open || !node) return;
    let closing = true;
    Promise.allSettled(node.getAnimations().map((animation) => animation.finished)).then(() => {
      if (closing) setPresent(false);
    });
    return () => {
      closing = false;
    };
  }, [open]);

  if (!present) return null;
  return (
    <div
      ref={ref}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        ready && "starting:grid-rows-[0fr] starting:opacity-0"
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

function Items({ items, level }: { items: TreeItem[]; level: number }) {
  return items.map((item, i) => (
    <Item key={item.id} item={item} level={level} position={i + 1} count={items.length} />
  ));
}

function Item({
  item,
  level,
  position,
  count,
}: {
  item: TreeItem;
  level: number;
  position: number;
  count: number;
}) {
  const tree = React.useContext(TreeContext) as TreeContextValue;
  const id = React.useId();
  const branch = item.children !== undefined;
  const expanded = branch && tree.open.has(item.id);
  const selected = tree.selected === item.id;

  return (
    <li
      ref={(node) => {
        if (node) tree.nodes.current.set(item.id, node);
        return () => {
          tree.nodes.current.delete(item.id);
        };
      }}
      role="treeitem"
      tabIndex={tree.stop === item.id ? 0 : -1}
      aria-level={level}
      aria-posinset={position}
      aria-setsize={count}
      aria-expanded={branch ? expanded : undefined}
      aria-selected={selected}
      aria-disabled={item.disabled || undefined}
      // Only its own row: by default the name would take in every item below.
      aria-labelledby={`${id}-label`}
      aria-describedby={item.trailing === undefined ? undefined : `${id}-trailing`}
      data-slot="tree-view-item"
      data-item={item.id}
      className="min-w-0 outline-none"
    >
      <div
        data-slot="tree-view-row"
        className={cn(
          "flex h-8 select-none items-center gap-1 rounded-md pe-2.5 text-sm transition-colors duration-150",
          "[[role=treeitem]:focus-visible>&]:ring-[3px] [[role=treeitem]:focus-visible>&]:ring-ring/50 [[role=treeitem]:focus-visible>&]:ring-inset",
          item.disabled
            ? "opacity-50"
            : cn(
                "cursor-pointer",
                selected ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
              )
        )}
        style={{ paddingInlineStart: `calc(${level - 1} * var(--tree-indent) + 0.25rem)` }}
      >
        <span
          aria-hidden="true"
          data-slot={branch ? "tree-view-toggle" : undefined}
          className="grid size-6 shrink-0 place-items-center text-muted-foreground"
        >
          {branch ? (
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              strokeWidth={2}
              className={cn(
                "size-4 transition-transform duration-200 ease-out motion-reduce:transition-none",
                expanded ? "rotate-90" : "rtl:rotate-180"
              )}
            />
          ) : null}
        </span>
        <span
          id={`${id}-label`}
          className="flex min-w-0 flex-1 items-center gap-2 [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0"
        >
          {tree.renderItem ? (
            tree.renderItem(item, { level, branch, expanded, selected })
          ) : (
            <>
              <span aria-hidden="true" className="shrink-0 text-muted-foreground">
                {item.icon ?? (
                  <HugeiconsIcon
                    icon={branch ? (expanded ? Folder02Icon : Folder01Icon) : File02Icon}
                    strokeWidth={1.75}
                  />
                )}
              </span>
              <span className="truncate">{item.label}</span>
            </>
          )}
        </span>
        {item.trailing === undefined ? null : (
          <span id={`${id}-trailing`} className="shrink-0 text-muted-foreground text-xs">
            {item.trailing}
          </span>
        )}
      </div>
      {item.children?.length ? (
        <Branch open={expanded} ready={tree.ready}>
          <ul
            role="group"
            data-slot="tree-view-group"
            className="relative before:pointer-events-none before:absolute before:inset-y-0 before:start-(--tree-guide) before:z-10 before:w-px before:bg-border"
            style={
              {
                // Straight down from the middle of the chevron above.
                "--tree-guide": `calc(${level - 1} * var(--tree-indent) + 1rem)`,
              } as React.CSSProperties
            }
          >
            <Items items={item.children} level={level + 1} />
          </ul>
        </Branch>
      ) : null}
    </li>
  );
}

/**
 * Files, folders, or any other hierarchy, drawn from data.
 *
 * A complete tree for the keyboard: one Tab stop, Up and Down move through
 * what is visible, Right opens an item or steps into it, Left closes it or
 * steps out (both mirrored in RTL), Home and End jump, Enter and Space select
 * and toggle, typing finds a label, and an asterisk opens every sibling. Name
 * it with `aria-label` or `aria-labelledby`.
 *
 * A click on a row selects it and opens or closes it; a click on the chevron
 * only does the latter. Only open branches are in the page. Set
 * `--tree-indent` to change the step per level.
 */
const TreeView = React.forwardRef<HTMLUListElement, TreeViewProps>(
  (
    {
      className,
      items,
      expanded: expandedProp,
      defaultExpanded = [],
      onExpandedChange,
      selected: selectedProp,
      defaultSelected = null,
      onSelectedChange,
      renderItem,
      onKeyDown,
      onClick,
      onFocus,
      ...props
    },
    ref
  ) => {
    const [innerExpanded, setInnerExpanded] = React.useState(defaultExpanded);
    const [innerSelected, setInnerSelected] = React.useState(defaultSelected);
    const [focused, setFocused] = React.useState<string>();
    const [ready, setReady] = React.useState(false);
    const nodes = React.useRef(new Map<string, HTMLLIElement>());
    const typing = React.useRef({ text: "", at: 0 });
    React.useEffect(() => setReady(true), []);

    const expanded = expandedProp ?? innerExpanded;
    const selected = selectedProp === undefined ? innerSelected : selectedProp;
    const open = React.useMemo(() => new Set(expanded), [expanded]);
    const visible = visibleItems(items, open);
    const find = (id: string | null | undefined) => visible.find(({ item }) => item.id === id);
    const stop = (find(focused) ?? find(selected) ?? visible[0])?.item.id;

    const focus = (id: string | undefined) => {
      if (id !== undefined) nodes.current.get(id)?.focus();
    };

    const setOpen = (ids: string[], value: boolean) => {
      // Closing a branch must not take the focus with it.
      for (const id of ids) {
        const node = nodes.current.get(id);
        if (!value && node?.contains(document.activeElement)) node.focus();
      }
      const next = value
        ? [...expanded, ...ids.filter((id) => !open.has(id))]
        : expanded.filter((id) => !ids.includes(id));
      setInnerExpanded(next);
      onExpandedChange?.(next);
    };

    const toggle = (item: TreeItem) => {
      if (item.children && !item.disabled) setOpen([item.id], !open.has(item.id));
    };

    const activate = (item: TreeItem) => {
      if (item.disabled) return;
      setInnerSelected(item.id);
      onSelectedChange?.(item.id);
      toggle(item);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      const index = visible.findIndex(({ item }) => nodes.current.get(item.id) === event.target);
      const current = visible[index];
      // Keys pressed in a control inside a row belong to that control.
      if (!current) return;
      const { item, parent } = current;
      const isOpen = item.children !== undefined && open.has(item.id);
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const { text, at } = typing.current;
      const midWord = text !== "" && event.timeStamp - at < TYPING;

      if (event.key === "ArrowDown") focus(visible[index + 1]?.item.id);
      else if (event.key === "ArrowUp") focus(visible[index - 1]?.item.id);
      else if (event.key === "Home") focus(visible[0]?.item.id);
      else if (event.key === "End") focus(visible.at(-1)?.item.id);
      else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
        if (isOpen) focus(item.children?.[0]?.id);
        else toggle(item);
      } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
        if (isOpen && !item.disabled) toggle(item);
        else focus(parent);
      } else if (event.key === "Enter" || (event.key === " " && !midWord)) activate(item);
      else if (event.key === "*") {
        const siblings = visible.filter(
          (other) => other.parent === parent && other.item.children && !other.item.disabled
        );
        setOpen(
          siblings.map((other) => other.item.id),
          true
        );
      } else if (event.key.length === 1) {
        const typed = (midWord ? text : "") + event.key.toLocaleLowerCase();
        typing.current = { text: typed, at: event.timeStamp };
        // The same letter again steps through the matches.
        const repeated = [...typed].every((letter) => letter === typed[0]);
        const query = repeated ? typed.charAt(0) : typed;
        const from = index + (repeated ? 1 : 0);
        const match = [...visible.slice(from), ...visible.slice(0, from)].find((other) =>
          other.item.label.toLocaleLowerCase().startsWith(query)
        );
        focus(match?.item.id);
      } else return;
      event.preventDefault();
    };

    const handleClick = (event: React.MouseEvent<HTMLUListElement>) => {
      onClick?.(event);
      const target = event.target as Element;
      const row = target.closest("[data-slot=tree-view-row]");
      if (event.defaultPrevented || !row || target.closest("a, button, input, label")) return;
      const item = find(row.parentElement?.dataset.item)?.item;
      if (!item) return;
      if (target.closest("[data-slot=tree-view-toggle]")) toggle(item);
      else activate(item);
    };

    const handleFocus = (event: React.FocusEvent<HTMLUListElement>) => {
      onFocus?.(event);
      setFocused(event.target.closest<HTMLElement>("[data-item]")?.dataset.item);
    };

    const context = React.useMemo(
      () => ({ open, selected, stop, ready, nodes, renderItem }),
      [open, selected, stop, ready, renderItem]
    );

    return (
      <ul
        ref={ref}
        role="tree"
        data-slot="tree-view"
        className={cn("w-full min-w-0 [--tree-indent:1rem]", className)}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
        onFocus={handleFocus}
        {...props}
      >
        <TreeContext.Provider value={context}>
          <Items items={items} level={1} />
        </TreeContext.Provider>
      </ul>
    );
  }
);
TreeView.displayName = "TreeView";

export { TreeView };
