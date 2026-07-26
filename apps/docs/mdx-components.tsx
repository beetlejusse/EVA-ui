import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

import { CodeBlock } from "@/components/registry/code-block";
import { cn } from "@/lib/utils";

/**
 * Global MDX element mapping — styles the prose docs (/docs/**) so they match
 * the rest of the design system rather than looking like raw HTML.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: (props: ComponentPropsWithoutRef<"h1">) => (
      <h1
        className="mt-2 scroll-m-20 text-3xl font-bold tracking-tight text-foreground"
        {...props}
      />
    ),
    h2: ({ className, ...props }: ComponentPropsWithoutRef<"h2">) => (
      <h2
        className={cn(
          "mt-12 scroll-m-20 border-b border-border pb-2 text-2xl font-semibold tracking-tight first:mt-0",
          className
        )}
        {...props}
      />
    ),
    h3: ({ className, ...props }: ComponentPropsWithoutRef<"h3">) => (
      <h3
        className={cn("mt-8 scroll-m-20 text-lg font-semibold tracking-tight", className)}
        {...props}
      />
    ),
    p: ({ className, ...props }: ComponentPropsWithoutRef<"p">) => (
      <p
        className={cn("leading-7 text-muted-foreground [&:not(:first-child)]:mt-5", className)}
        {...props}
      />
    ),
    ul: ({ className, ...props }: ComponentPropsWithoutRef<"ul">) => (
      <ul
        className={cn("my-5 ml-6 list-disc space-y-2 text-muted-foreground", className)}
        {...props}
      />
    ),
    ol: ({ className, ...props }: ComponentPropsWithoutRef<"ol">) => (
      <ol
        className={cn("my-5 ml-6 list-decimal space-y-2 text-muted-foreground", className)}
        {...props}
      />
    ),
    li: ({ className, ...props }: ComponentPropsWithoutRef<"li">) => (
      <li className={cn("leading-7 marker:text-muted-foreground/60", className)} {...props} />
    ),
    a: ({ href = "", className, ...props }: ComponentPropsWithoutRef<"a">) => {
      const styles = cn(
        "font-medium text-foreground underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary",
        className
      );
      if (href.startsWith("/")) {
        return <Link href={href} className={styles} {...props} />;
      }
      return <a href={href} className={styles} target="_blank" rel="noreferrer" {...props} />;
    },
    strong: (props: ComponentPropsWithoutRef<"strong">) => (
      <strong className="font-semibold text-foreground" {...props} />
    ),
    blockquote: ({ className, ...props }: ComponentPropsWithoutRef<"blockquote">) => (
      <blockquote
        className={cn(
          "mt-6 border-l-2 border-primary/50 pl-6 italic text-muted-foreground",
          className
        )}
        {...props}
      />
    ),
    table: ({ className, ...props }: ComponentPropsWithoutRef<"table">) => (
      <div className="my-6 w-full overflow-x-auto">
        <table className={cn("w-full border-collapse text-sm", className)} {...props} />
      </div>
    ),
    th: ({ className, ...props }: ComponentPropsWithoutRef<"th">) => (
      <th
        className={cn(
          "border-b border-border px-4 py-2 text-left font-medium text-foreground",
          className
        )}
        {...props}
      />
    ),
    td: ({ className, ...props }: ComponentPropsWithoutRef<"td">) => (
      <td
        className={cn("border-b border-border/60 px-4 py-2 text-muted-foreground", className)}
        {...props}
      />
    ),
    hr: (props: ComponentPropsWithoutRef<"hr">) => (
      <hr className="my-10 border-border" {...props} />
    ),
    code: ({ className, ...props }: ComponentPropsWithoutRef<"code">) => (
      <code
        className={cn(
          "relative rounded bg-muted px-[0.4rem] py-[0.2rem] font-mono text-[0.85em] text-foreground",
          className
        )}
        {...props}
      />
    ),
    pre: ({ children, ...props }: ComponentPropsWithoutRef<"pre">) => {
      // Extract the raw text/lang from the nested <code> for our CodeBlock.
      const child = children as { props?: { children?: string; className?: string } } | undefined;
      const raw = typeof child?.props?.children === "string" ? child.props.children : "";
      const lang = child?.props?.className?.replace("language-", "") ?? "tsx";
      if (raw) {
        return <CodeBlock code={raw.replace(/\n$/, "")} language={lang} />;
      }
      return <pre {...props}>{children}</pre>;
    },
    ...components,
  };
}
