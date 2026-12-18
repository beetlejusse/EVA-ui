"use client";

import { demoLoaders } from "@evaui/registry/demos";
import { type ComponentType, type LazyExoticComponent, Suspense, lazy } from "react";

/**
 * Lazy components are cached at module scope: `lazy()` must return the same
 * component identity across renders, or React would remount the demo (and
 * throw away its state) every time the page re-renders.
 */
const cache = new Map<string, LazyExoticComponent<ComponentType>>();

function MissingDemo() {
  return null;
}

function resolveDemo(component: string, name: string) {
  const load = demoLoaders[component];
  if (!load) return null;

  const key = `${component}/${name}`;
  let Demo = cache.get(key);
  if (!Demo) {
    Demo = lazy(async () => {
      const demos = (await load()).default;
      return { default: demos[name] ?? MissingDemo };
    });
    cache.set(key, Demo);
  }
  return Demo;
}

function DemoFallback() {
  return (
    <div
      aria-hidden="true"
      className="h-9 w-40 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
    />
  );
}

interface RegistryDemoProps {
  /** Registry item name, e.g. `dialog`. Selects which demo module to load. */
  component: string;
  /** Demo name within that module: the item name itself, or one of its examples. */
  name: string;
}

/**
 * Renders a shared demo from `@evaui/registry/demos`.
 *
 * Each component's demos are a separate chunk, loaded on demand, so a
 * component page ships only its own demos and their dependencies. The demo is
 * still server-rendered: React resolves the lazy import during SSR and
 * streams the result inside the Suspense boundary.
 */
export function RegistryDemo({ component, name }: RegistryDemoProps) {
  const Demo = resolveDemo(component, name);
  if (!Demo) return null;

  return (
    <Suspense fallback={<DemoFallback />}>
      <Demo />
    </Suspense>
  );
}
