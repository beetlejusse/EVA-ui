import type { ComponentType } from "react";

/**
 * What every `demos/<component>.tsx` module default-exports: live demo
 * components keyed by demo name.
 *
 * The key `<component>` is the hero preview at the top of the component's
 * page; every other key matches the `name` of one of the entry's `examples`
 * in the manifest.
 */
export type DemoMap = Record<string, ComponentType>;
