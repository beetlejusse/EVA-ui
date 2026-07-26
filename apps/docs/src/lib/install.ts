import { siteConfig } from "@/config/site";

/**
 * The install command for a component. Bun throughout, per project policy —
 * `bunx` is the Bun equivalent of `npx`. The namespaced form (`@evaui/button`)
 * resolves once the consumer registers the namespace in components.json.
 */
export function installCommand(name: string): string {
  return `bunx shadcn@latest add ${siteConfig.namespace}/${name}`;
}

/** The command to register the whole registry index. */
export const initCommand = "bunx shadcn@latest init";
