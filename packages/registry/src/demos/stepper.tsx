"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

import type { DemoMap } from "./types";

const checkout = [
  { step: 1, title: "Cart", body: "Two items in your cart: a mechanical keyboard and a desk mat." },
  { step: 2, title: "Shipping", body: "Standard delivery to London, arriving in 3 to 5 days." },
  { step: 3, title: "Payment", body: "Pay by card, or with the wallet saved on this device." },
  { step: 4, title: "Review", body: "Check the order, then place it. You can still go back." },
];

function StepperDemo() {
  return (
    <Stepper defaultValue={2} className="@container max-w-xl">
      <StepperList aria-label="Checkout">
        {checkout.map(({ step, title }) => (
          <StepperItem key={step} step={step}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle className="@max-lg:sr-only">{title}</StepperTitle>
            </StepperTrigger>
            {step < checkout.length ? <StepperSeparator /> : null}
          </StepperItem>
        ))}
      </StepperList>
      {checkout.map(({ step, title, body }) => (
        <StepperContent
          key={step}
          step={step}
          className="rounded-lg border border-dashed p-6 text-center"
        >
          <p className="font-medium text-sm">{title}</p>
          <p className="mt-1 text-muted-foreground text-sm">{body}</p>
        </StepperContent>
      ))}
    </Stepper>
  );
}

const onboarding = [
  { step: 1, title: "Create your account", description: "Signed up as ada@evaui.dev." },
  {
    step: 2,
    title: "Set up the workspace",
    description: "Name it and choose where your data lives.",
  },
  { step: 3, title: "Invite your team", description: "Add teammates by email or share a link." },
  { step: 4, title: "Ship your first project", description: "Connect a repository and deploy." },
];

function StepperVerticalDemo() {
  return (
    <Stepper defaultValue={2} orientation="vertical" className="max-w-sm">
      <StepperList aria-label="Onboarding">
        {onboarding.map(({ step, title, description }) => (
          <StepperItem key={step} step={step}>
            <StepperTrigger>
              <StepperIndicator />
              <span className="flex flex-col">
                <StepperTitle>{title}</StepperTitle>
                <StepperDescription>{description}</StepperDescription>
              </span>
            </StepperTrigger>
            {step < onboarding.length ? <StepperSeparator /> : null}
          </StepperItem>
        ))}
      </StepperList>
    </Stepper>
  );
}

const formSteps = [
  { step: 1, title: "Account" },
  { step: 2, title: "Workspace" },
  { step: 3, title: "Confirm" },
];

function StepperFormDemo() {
  const [step, setStep] = React.useState(1);
  const [furthest, setFurthest] = React.useState(1);
  const [submitting, setSubmitting] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "Ada Lovelace",
    email: "ada@evaui.dev",
    workspace: "",
  });
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const done = step > formSteps.length;

  function goTo(next: number) {
    setStep(next);
    setFurthest((current) => Math.max(current, next));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < formSteps.length) {
      goTo(step + 1);
      return;
    }
    setSubmitting(true);
    timer.current = setTimeout(() => {
      setSubmitting(false);
      goTo(formSteps.length + 1);
    }, 1200);
  }

  function reset() {
    setStep(1);
    setFurthest(1);
    setForm((current) => ({ ...current, workspace: "" }));
  }

  return (
    <Stepper value={step} onValueChange={goTo} className="max-w-md">
      <StepperList aria-label="Create a workspace">
        {formSteps.map((item) => (
          <StepperItem
            key={item.step}
            step={item.step}
            disabled={item.step > furthest || submitting || done}
            loading={submitting}
          >
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>{item.title}</StepperTitle>
            </StepperTrigger>
            {item.step < formSteps.length ? <StepperSeparator /> : null}
          </StepperItem>
        ))}
      </StepperList>

      {done ? (
        <div className="grid justify-items-start gap-3 rounded-lg border bg-card p-4 text-card-foreground">
          <p className="text-sm" role="status">
            <span className="font-medium">{form.workspace}</span> is ready. We sent a confirmation
            to {form.email}.
          </p>
          <Button variant="outline" size="sm" onClick={reset}>
            Start over
          </Button>
        </div>
      ) : (
        <form
          className="grid gap-4 rounded-lg border bg-card p-4 text-card-foreground"
          onSubmit={handleSubmit}
        >
          <StepperContent step={1} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="stepper-demo-name">Full name</Label>
              <Input
                id="stepper-demo-name"
                name="name"
                autoComplete="name"
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="stepper-demo-email">Work email</Label>
              <Input
                id="stepper-demo-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>
          </StepperContent>
          <StepperContent step={2} className="grid gap-2">
            <Label htmlFor="stepper-demo-workspace">Workspace name</Label>
            <Input
              id="stepper-demo-workspace"
              name="workspace"
              placeholder="Analytical Engines"
              required
              value={form.workspace}
              onChange={(event) => setForm({ ...form, workspace: event.target.value })}
            />
            <p className="text-muted-foreground text-sm">You can rename it later in settings.</p>
          </StepperContent>
          <StepperContent step={3}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Owner</dt>
              <dd className="truncate">{form.name}</dd>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="truncate">{form.email}</dd>
              <dt className="text-muted-foreground">Workspace</dt>
              <dd className="truncate">{form.workspace}</dd>
            </dl>
          </StepperContent>
          <div className="flex items-center justify-between gap-2">
            <p className="text-muted-foreground text-sm" aria-live="polite">
              Step {step} of {formSteps.length}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={step === 1 || submitting}
                onClick={() => goTo(step - 1)}
              >
                Back
              </Button>
              <Button type="submit" disabled={submitting}>
                {step === formSteps.length ? "Create workspace" : "Next"}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Stepper>
  );
}

const demos: DemoMap = {
  stepper: StepperDemo,
  "stepper-vertical": StepperVerticalDemo,
  "stepper-form": StepperFormDemo,
};

export default demos;
