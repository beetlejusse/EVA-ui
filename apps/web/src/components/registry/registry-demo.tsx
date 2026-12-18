"use client";

import { type DemoMap, demoLoaders } from "@evaui/registry/demos";
import { type ComponentType, type LazyExoticComponent, Suspense, lazy } from "react";

/**
 * Demo modules that have finished loading, by component. A demo whose module
 * is already here renders straight away, so the page never flashes a loading
 * state for it.
 */
const loaded = new Map<string, DemoMap>();
/** In-flight loads, so a hover and a click never fetch the same chunk twice. */
const pending = new Map<string, Promise<DemoMap | undefined>>();

/**
 * Start loading a component's demos ahead of time (on hover or focus of a link
 * to it, or once the page is idle). Safe to call repeatedly.
 */
export function preloadDemos(component: string): Promise<DemoMap | undefined> {
  const done = loaded.get(component);
  if (done) return Promise.resolve(done);
  const inflight = pending.get(component);
  if (inflight) return inflight;

  const load = demoLoaders[component];
  if (!load) return Promise.resolve(undefined);
  const promise = load().then(
    (mod) => {
      loaded.set(component, mod.default);
      pending.delete(component);
      return mod.default;
    },
    () => {
      // A failed preload is retried by the next attempt.
      pending.delete(component);
      return undefined;
    }
  );
  pending.set(component, promise);
  return promise;
}

/**
 * Lazy components are cached at module scope: `lazy()` must return the same
 * component identity across renders, or React would remount the demo (and
 * throw away its state) every time the page re-renders.
 */
const lazyCache = new Map<string, LazyExoticComponent<ComponentType>>();

function MissingDemo() {
  return null;
}

function resolveDemo(component: string, name: string): ComponentType | null {
  if (!demoLoaders[component]) return null;

  const ready = loaded.get(component);
  if (ready) return ready[name] ?? MissingDemo;

  const key = `${component}/${name}`;
  let Demo = lazyCache.get(key);
  if (!Demo) {
    Demo = lazy(async () => {
      const demos = await preloadDemos(component);
      if (!demos) throw new Error(`Could not load the ${component} demos`);
      return { default: demos[name] ?? MissingDemo };
    });
    lazyCache.set(key, Demo);
  }
  return Demo;
}

/**
 * Shown only while a demo's chunk is still downloading. It stays invisible
 * for the first moments, so a quick load shows nothing at all, then fades in
 * as a quiet, centered indicator instead of a placeholder shape that would
 * jump to the real demo.
 */
function DemoFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-40 w-full animate-[demo-fallback-in_300ms_ease-out_250ms_both] items-center justify-center gap-1.5 motion-reduce:animate-none"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-[demo-fallback-dot_1.1s_ease-in-out_infinite] rounded-full bg-muted-foreground/50 motion-reduce:animate-none"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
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
 * streams the result inside the Suspense boundary. The boundary is always
 * there, even for a demo that is already loaded, so the tree has the same
 * shape on the server and in the browser.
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
