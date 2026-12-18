import type { ComponentType } from "react";

export type PageLoader = () => Promise<{ default: ComponentType }>;

/**
 * Lazy loaders for the blocks, keyed by registry name. Each block is its own
 * chunk, so the gallery only downloads the ones it shows.
 */
export const blockLoaders: Record<string, PageLoader> = {};
