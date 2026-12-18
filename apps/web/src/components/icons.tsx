/**
 * Icon set — HugeIcons behind a lucide-compatible surface.
 *
 * Each export is a small `forwardRef` wrapper around `HugeiconsIcon` bound to a
 * specific free icon, so call sites stay ergonomic (`<ArrowRight className="size-4" />`,
 * `<Sun ref={ref} />`, `<Copy size={16} />`) and the whole app imports icons
 * from one place. This is the only module that touches `@hugeicons/*`.
 */
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpLeft01Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  CommandLineIcon,
  ComputerIcon,
  Copy01Icon,
  Download01Icon,
  FavouriteIcon,
  GithubIcon,
  Loading03Icon,
  Menu01Icon,
  Moon02Icon,
  PaintBoardIcon,
  Search01Icon,
  SmartPhone01Icon,
  SourceCodeIcon,
  StarIcon,
  Sun03Icon,
  Tablet01Icon,
  Tick02Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type HugeiconsIconProps } from "@hugeicons/react";
import { forwardRef } from "react";

export type IconProps = Omit<HugeiconsIconProps, "icon">;

function icon(node: HugeiconsIconProps["icon"], name: string) {
  const Icon = forwardRef<SVGSVGElement, IconProps>((props, ref) => (
    <HugeiconsIcon ref={ref} icon={node} {...props} />
  ));
  Icon.displayName = name;
  return Icon;
}

export const ArrowLeft = icon(ArrowLeft01Icon, "ArrowLeft");
export const ArrowRight = icon(ArrowRight01Icon, "ArrowRight");
export const ArrowUpLeft = icon(ArrowUpLeft01Icon, "ArrowUpLeft");
export const ArrowUpRight = icon(ArrowUpRight01Icon, "ArrowUpRight");
export const Check = icon(Tick02Icon, "Check");
export const Code = icon(SourceCodeIcon, "Code");
export const Copy = icon(Copy01Icon, "Copy");
export const Download = icon(Download01Icon, "Download");
export const Eye = icon(ViewIcon, "Eye");
export const Github = icon(GithubIcon, "Github");
export const Heart = icon(FavouriteIcon, "Heart");
export const Loader2 = icon(Loading03Icon, "Loader2");
export const Menu = icon(Menu01Icon, "Menu");
export const Monitor = icon(ComputerIcon, "Monitor");
export const Moon = icon(Moon02Icon, "Moon");
export const Palette = icon(PaintBoardIcon, "Palette");
export const Search = icon(Search01Icon, "Search");
export const Smartphone = icon(SmartPhone01Icon, "Smartphone");
export const Star = icon(StarIcon, "Star");
export const Sun = icon(Sun03Icon, "Sun");
export const Tablet = icon(Tablet01Icon, "Tablet");
export const Terminal = icon(CommandLineIcon, "Terminal");
export const X = icon(Cancel01Icon, "X");
