import { Button } from "@evaui/registry";
import Link from "next/link";

import { ArrowUpRight } from "@/components/icons";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { CodeBlock } from "@/components/registry/code-block";
import { docsHref, siteConfig } from "@/config/site";
import { type HighlightLang, highlight } from "@/lib/highlight";
import { installCommand } from "@/lib/install";

const registryUrl = `${siteConfig.url}/r/{name}.json`;

const steps: {
  title: string;
  body: string;
  filename: string;
  language: HighlightLang;
  code: string;
}[] = [
  {
    title: "Register the namespace",
    body: "Add one line to the components.json that shadcn init created. It tells the CLI where @evaui components come from.",
    filename: "components.json",
    language: "json",
    code: `{
  "registries": {
    "${siteConfig.namespace}": "${registryUrl}"
  }
}`,
  },
  {
    title: "Add a component",
    body: "The CLI fetches the source, installs the packages it imports, and pulls in any evaui components it builds on.",
    filename: "terminal",
    language: "bash",
    code: installCommand("dialog", "bun"),
  },
  {
    title: "Use it, then make it yours",
    body: "The file now lives in your project. Import it like any other component, and change whatever you like.",
    filename: "app/page.tsx",
    language: "tsx",
    code: `import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function Page() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>It is your code now.</DialogTitle>
      </DialogContent>
    </Dialog>
  );
}`,
  },
];

/**
 * The install flow as three numbered steps, each beside the exact code it
 * involves. Snippets are highlighted on the server.
 */
export async function HowItWorksSection() {
  const highlighted = await Promise.all(steps.map((step) => highlight(step.code, step.language)));

  return (
    <section id="how-it-works" className="relative w-full px-2 sm:px-3">
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card px-5 py-20 sm:px-8 md:px-12 md:py-28">
        <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial opacity-70" />
        <div className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-primary/10 blur-[130px]" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-6 max-w-2xl">
            <span className="mb-4 inline-flex items-center gap-3 font-medium text-brand text-xs uppercase tracking-[0.3em]">
              <span className="h-px w-8 bg-brand" />
              How it works / 02
            </span>
            <SplitHeading
              as="h2"
              className="font-semibold text-4xl leading-[1.02] tracking-[-0.015em] sm:text-5xl md:text-6xl"
              segments={[
                { text: "Three steps." },
                { break: true },
                { text: "Then it is yours.", accent: true },
              ]}
            />
          </div>

          <ol>
            {steps.map((step, index) => (
              <li key={step.title} className="border-border/70 border-t first:border-t-0">
                <Reveal className="grid gap-6 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-12">
                  <div className="flex gap-6">
                    <span
                      aria-hidden
                      className="pt-1.5 font-mono text-brand text-xs tabular-nums tracking-[0.14em]"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display font-semibold text-2xl tracking-tight sm:text-3xl">
                        {step.title}
                      </h3>
                      <p className="mt-3 max-w-md text-base text-muted-foreground leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </div>
                  <CodeBlock
                    code={step.code}
                    html={highlighted[index]}
                    language={step.language}
                    filename={step.filename}
                    className="my-0"
                  />
                </Reveal>
              </li>
            ))}
          </ol>

          <div className="mt-4 flex flex-col items-stretch gap-3 border-border/70 border-t pt-10 sm:flex-row sm:items-center">
            <Button size="lg" asChild>
              <Link href={docsHref("/installation")} className="inline-flex items-center gap-2">
                Read the installation guide
                <ArrowUpRight size={16} />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={docsHref("/theming")}>Theming</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
