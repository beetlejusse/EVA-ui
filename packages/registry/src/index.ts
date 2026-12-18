export { Button, buttonVariants, type ButtonProps } from "./ui/button";
export { ShimmerButton, type ShimmerButtonProps } from "./ui/shimmer-button";
export { Marquee, type MarqueeProps } from "./ui/marquee";
export {
  defaultNavbarGroups,
  Navbar,
  type NavbarGroup,
  type NavbarLink,
  type NavbarProps,
} from "./ui/navbar";
export { cn } from "./lib/utils";
export {
  registry,
  getRegistryItems,
  getPublicEntries,
  getBlockEntries,
  getTemplateEntries,
  getEntryByName,
  getCategories,
  type EntryKind,
  type RegistryEntry,
  type PropDef,
  type ExampleDef,
} from "./registry";

/** Path (from the package root) to the component source tree. */
export const REGISTRY_SOURCE_DIR = "src";
