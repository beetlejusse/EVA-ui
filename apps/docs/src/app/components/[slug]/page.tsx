import { getEntryByName, getPublicEntries } from "@evaui/registry/registry";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ComponentPreview } from "@/components/registry/component-preview";
import { getDemo } from "@/components/registry/demos";
import { InstallCommand } from "@/components/registry/install-command";
import { PropsTable } from "@/components/registry/props-table";
import { siteUrl } from "@/config/site";
import { getPrimarySource } from "@/lib/registry";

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

export default async function ComponentPage({ params }: PageProps) {
  const { slug } = await params;
  const entry = getEntryByName(slug);
  if (!entry || entry.hidden) notFound();

  const { item } = entry;
  const source = getPrimarySource(item.name);
  const deps = [...(item.dependencies ?? [])];
  const registryDeps = [...(item.registryDependencies ?? [])];

  return (
    <div>
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Docs
          </Link>
          <span>/</span>
          <a href={siteUrl("/components")} className="hover:text-foreground">
            Components
          </a>
          <span>/</span>
          <span className="text-foreground">{item.title}</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{item.title}</h1>
        <p className="text-lg text-muted-foreground">{item.description}</p>
      </div>

      {(deps.length > 0 || registryDeps.length > 0) && (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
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

      <div className="mt-6">
        <InstallCommand name={item.name} />
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Preview</h2>
        <ComponentPreview
          preview={getDemo(item.name)}
          code={source?.content ?? "// source unavailable"}
          language="tsx"
        />
      </section>

      {entry.examples && entry.examples.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-1 text-xl font-semibold tracking-tight">Examples</h2>
          <div className="mt-6 space-y-12">
            {entry.examples.map((example) => (
              <div key={example.name}>
                <h3 className="text-base font-semibold">{example.title}</h3>
                {example.description ? (
                  <p className="mt-1 text-sm text-muted-foreground">{example.description}</p>
                ) : null}
                <div className="mt-4">
                  <ComponentPreview preview={getDemo(example.name)} code={example.code} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {entry.props && entry.props.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">Props</h2>
          <PropsTable props={entry.props} />
        </section>
      )}

      <section className="mt-14">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Source</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          The exact file copied into your project, read from the registry at build time.
        </p>
        {source ? (
          <ComponentPreview
            preview={getDemo(item.name)}
            code={source.content}
            language="tsx"
            resizable={false}
          />
        ) : null}
      </section>
    </div>
  );
}
