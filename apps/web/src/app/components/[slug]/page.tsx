import { getEntryByName, getPublicEntries } from "@evaui/registry/registry";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CodeBlock } from "@/components/registry/code-block";
import { ComponentPreview, PreviewStage } from "@/components/registry/component-preview";
import { ComponentView, SourceTabs } from "@/components/registry/component-view";
import { getDemo } from "@/components/registry/demos";
import { InstallTabs } from "@/components/registry/install-tabs";
import { PropsTable } from "@/components/registry/props-table";
import { RegistryDemo } from "@/components/registry/registry-demo";
import { docsHref } from "@/config/site";
import { highlight } from "@/lib/highlight";
import { installCommand } from "@/lib/install";
import { getPrimarySource, toJavaScript } from "@/lib/registry";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublicEntries().map((entry) => ({ slug: entry.item.name }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntryByName(slug);
  if (!entry) return {};
  const title = entry.item.title ?? entry.item.name;
  return { title, description: entry.item.description };
}

/** Whole-app shells: they need a tall, fixed-width stage to render believably. */
const SHELL_COMPONENTS = new Set(["navbar", "sidebar", "sidebar-v2"]);

function SectionHeading({ children }: { children: string }) {
  return <h2 className="mb-5 font-bold font-display text-2xl tracking-tight">{children}</h2>;
}

export default async function ComponentPage({ params }: PageProps) {
  const { slug } = await params;
  const entry = getEntryByName(slug);
  if (!entry || entry.hidden) notFound();

  const { item } = entry;
  const source = getPrimarySource(item.name);
  const deps = [...(item.dependencies ?? [])];
  const registryDeps = [...(item.registryDependencies ?? [])];
  const isNav = SHELL_COMPONENTS.has(item.name);

  // The original components keep their demos in this app; everything else is
  // lazy-loaded from the shared demo modules in @evaui/registry.
  const renderDemo = (name: string) =>
    getDemo(name) ?? <RegistryDemo component={item.name} name={name} />;
  const filename = source?.path.split("/").pop();

  // Highlight everything on the server: TS source, its JS variant, examples.
  const tsRaw = source?.content ?? "// source unavailable";
  const jsRaw = toJavaScript(tsRaw);
  const [tsHtml, jsHtml, exampleHtml] = await Promise.all([
    highlight(tsRaw, "tsx"),
    highlight(jsRaw, "jsx"),
    Promise.all((entry.examples ?? []).map((example) => highlight(example.code, "tsx"))),
  ]);

  const previewPane = (
    <>
      <PreviewStage
        minH={isNav ? "30rem" : "24rem"}
        resizable={!isNav}
        flush={entry.stage === "flush"}
      >
        {renderDemo(item.name)}
      </PreviewStage>

      {entry.examples && entry.examples.length > 0 && (
        <section className="mt-14">
          <SectionHeading>Examples</SectionHeading>
          <div className="space-y-10">
            {entry.examples.map((example, i) => (
              <div key={example.name}>
                <h3 className="font-semibold text-base">{example.title}</h3>
                {example.description ? (
                  <p className="mt-1 text-muted-foreground text-sm">{example.description}</p>
                ) : null}
                <div className="mt-4">
                  <ComponentPreview
                    preview={renderDemo(example.name)}
                    code={example.code}
                    codeHtml={exampleHtml[i]}
                    minH={isNav ? "28rem" : "18rem"}
                    resizable={!isNav}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {entry.props && entry.props.length > 0 && (
        <section className="mt-14">
          <SectionHeading>Props</SectionHeading>
          <PropsTable props={entry.props} />
        </section>
      )}
    </>
  );

  const codePane = (
    <>
      <section>
        <SectionHeading>Installation</SectionHeading>
        {(deps.length > 0 || registryDeps.length > 0) && (
          <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
            {registryDeps.map((dep) => (
              <span
                key={dep}
                className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-primary"
              >
                {dep}
              </span>
            ))}
            {deps.map((dep) => (
              <span
                key={dep}
                className="inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-1 font-mono text-muted-foreground"
              >
                {dep}
              </span>
            ))}
          </div>
        )}
        <InstallTabs name={item.name} />
        <p className="mt-4 text-muted-foreground text-sm">
          Requires the <span className="text-foreground">@evaui</span> namespace in your{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">components.json</code>.{" "}
          <Link
            href={docsHref("/installation")}
            className="text-foreground underline underline-offset-4"
          >
            Setup guide
          </Link>
        </p>
      </section>

      <section className="mt-12">
        <SectionHeading>Source</SectionHeading>
        <SourceTabs
          ts={<CodeBlock code={tsRaw} html={tsHtml} filename={filename} collapsible />}
          js={
            <CodeBlock
              code={jsRaw}
              html={jsHtml}
              filename={filename?.replace(/\.tsx?$/, ".jsx")}
              collapsible
            />
          }
        />
      </section>
    </>
  );

  // The catalog navigation and the page frame come from ../layout.tsx.
  return (
    <>
      <header className="border-border/60 border-b pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-medium text-primary capitalize">
            {entry.category}
          </span>
          <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 font-mono text-muted-foreground">
            {item.type}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-3xl">
            <h1 className="font-bold font-display text-4xl tracking-[-0.03em] sm:text-[2.75rem]">
              {item.title}
            </h1>
            <p className="mt-3 text-base text-muted-foreground leading-relaxed sm:text-lg">
              {item.description}
            </p>
          </div>
        </div>
      </header>

      <div className="mt-8">
        <ComponentView
          preview={previewPane}
          code={codePane}
          copyValue={installCommand(item.name, "bun")}
        />
      </div>
    </>
  );
}
