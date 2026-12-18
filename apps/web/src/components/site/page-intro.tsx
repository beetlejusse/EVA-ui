import type { ReactNode } from "react";

interface PageIntroProps {
  label: string;
  title: string;
  description: string;
  children?: ReactNode;
}

/** The opening of a catalog page: a small label, a display title, and a lead. */
export function PageIntro({ label, title, description, children }: PageIntroProps) {
  return (
    <header className="pt-10 pb-12 sm:pt-16 sm:pb-16">
      <p className="inline-flex items-center gap-3 font-medium text-brand text-xs uppercase tracking-[0.3em]">
        <span aria-hidden className="h-px w-8 bg-brand" />
        {label}
      </p>
      <h1 className="mt-5 max-w-3xl text-balance font-bold font-display text-4xl leading-[1.02] tracking-[-0.03em] sm:text-6xl">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-pretty text-base text-muted-foreground leading-relaxed sm:text-lg">
        {description}
      </p>
      {children ? <div className="mt-8">{children}</div> : null}
    </header>
  );
}
