"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import type { DemoMap } from "./types";

function FieldDemo() {
  return (
    <form className="w-full max-w-sm" onSubmit={(event) => event.preventDefault()}>
      <FieldSet>
        <FieldLegend>Profile</FieldLegend>
        <FieldDescription>This is how teammates see you across the workspace.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="field-demo-name">Display name</FieldLabel>
            <Input id="field-demo-name" name="name" defaultValue="Ada Lovelace" />
          </Field>
          <Field>
            <FieldLabel htmlFor="field-demo-handle">Username</FieldLabel>
            <Input
              id="field-demo-handle"
              name="handle"
              defaultValue="ada"
              autoComplete="username"
              aria-describedby="field-demo-handle-description"
            />
            <FieldDescription id="field-demo-handle-description">
              Your profile lives at evaui.dev/@ada. Letters, numbers, and dashes only.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="field-demo-bio">Bio</FieldLabel>
            <Textarea
              id="field-demo-bio"
              name="bio"
              placeholder="A sentence or two about what you work on."
            />
          </Field>
          <Field orientation="horizontal">
            <Button type="submit">Save profile</Button>
            <Button type="reset" variant="ghost">
              Reset
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}

type SignupField = "name" | "email" | "password";

type SignupErrors = Partial<Record<SignupField, Array<{ message: string }>>>;

const signupFields: SignupField[] = ["name", "email", "password"];

function validateSignup(data: FormData): SignupErrors {
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  const errors: SignupErrors = {};

  if (name.length === 0) errors.name = [{ message: "Enter your name." }];

  if (email.length === 0) errors.email = [{ message: "Enter your email address." }];
  else if (!email.includes("@") || !email.split("@")[1]?.includes(".")) {
    errors.email = [{ message: "Enter a complete email address, like ada@evaui.dev." }];
  }

  const passwordErrors: Array<{ message: string }> = [];
  if (password.length < 8) passwordErrors.push({ message: "Use at least 8 characters." });
  if (!Array.from(password).some((character) => character >= "0" && character <= "9")) {
    passwordErrors.push({ message: "Include at least one number." });
  }
  if (passwordErrors.length > 0) errors.password = passwordErrors;

  return errors;
}

function FieldValidationDemo() {
  const [errors, setErrors] = React.useState<SignupErrors>({});
  const [createdFor, setCreatedFor] = React.useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const nextErrors = validateSignup(data);
    setErrors(nextErrors);

    const firstInvalid = signupFields.find((field) => nextErrors[field]);
    if (firstInvalid) {
      setCreatedFor(null);
      const control = form.elements.namedItem(firstInvalid);
      if (control instanceof HTMLElement) control.focus();
      return;
    }
    setCreatedFor(String(data.get("email")));
    form.reset();
  }

  function clearError(field: SignupField) {
    setErrors((current) => {
      if (!current[field]) return current;
      const { [field]: _removed, ...rest } = current;
      return rest;
    });
  }

  return (
    <form className="w-full max-w-sm" noValidate onSubmit={handleSubmit}>
      <FieldGroup>
        <Field invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="field-demo-signup-name">Full name</FieldLabel>
          <Input
            id="field-demo-signup-name"
            name="name"
            autoComplete="name"
            required
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "field-demo-signup-name-error" : undefined}
            onChange={() => clearError("name")}
          />
          <FieldError id="field-demo-signup-name-error" errors={errors.name} />
        </Field>
        <Field invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="field-demo-signup-email">Work email</FieldLabel>
          <Input
            id="field-demo-signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "field-demo-signup-email-error" : undefined}
            onChange={() => clearError("email")}
          />
          <FieldError id="field-demo-signup-email-error" errors={errors.email} />
        </Field>
        <Field invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="field-demo-signup-password">Password</FieldLabel>
          <Input
            id="field-demo-signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password
                ? "field-demo-signup-password-hint field-demo-signup-password-error"
                : "field-demo-signup-password-hint"
            }
            onChange={() => clearError("password")}
          />
          <FieldDescription id="field-demo-signup-password-hint">
            At least 8 characters, with a number.
          </FieldDescription>
          <FieldError id="field-demo-signup-password-error" errors={errors.password} />
        </Field>
        <Field>
          <Button type="submit">Create account</Button>
          {createdFor ? (
            <output className="text-emerald-700 text-sm dark:text-emerald-400" aria-live="polite">
              Account created. We sent a confirmation link to {createdFor}.
            </output>
          ) : null}
        </Field>
      </FieldGroup>
    </form>
  );
}

function FieldHorizontalDemo() {
  return (
    <FieldGroup className="max-w-md">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="field-demo-preview">Preview deployments</FieldLabel>
          <FieldDescription id="field-demo-preview-description">
            Build a shareable preview for every pull request.
          </FieldDescription>
        </FieldContent>
        <Switch
          id="field-demo-preview"
          defaultChecked
          aria-describedby="field-demo-preview-description"
        />
      </Field>
      <Field orientation="horizontal" disabled>
        <FieldContent>
          <FieldLabel htmlFor="field-demo-sso">Require single sign-on</FieldLabel>
          <FieldDescription id="field-demo-sso-description">
            Available on the Enterprise plan.
          </FieldDescription>
        </FieldContent>
        <Switch id="field-demo-sso" disabled aria-describedby="field-demo-sso-description" />
      </Field>
      <FieldSeparator />
      <Field orientation="horizontal">
        <Checkbox
          id="field-demo-digest"
          defaultChecked
          aria-describedby="field-demo-digest-description"
        />
        <FieldContent>
          <FieldLabel htmlFor="field-demo-digest">Send me a weekly digest</FieldLabel>
          <FieldDescription id="field-demo-digest-description">
            Deploys, incidents, and usage, every Monday morning.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="field-demo-marketing" />
        <FieldLabel htmlFor="field-demo-marketing" className="font-normal">
          Tell me about new features
        </FieldLabel>
      </Field>
    </FieldGroup>
  );
}

const seats = [
  { value: "5", label: "Up to 5 seats" },
  { value: "25", label: "Up to 25 seats" },
  { value: "unlimited", label: "Unlimited seats" },
];

function FieldFieldsetDemo() {
  return (
    <form className="w-full max-w-sm" onSubmit={(event) => event.preventDefault()}>
      <FieldGroup>
        <FieldSet>
          <FieldLegend id="field-demo-seats-legend" variant="label">
            Team size
          </FieldLegend>
          <FieldDescription id="field-demo-seats-description">
            You can change this later from billing.
          </FieldDescription>
          <RadioGroup
            name="seats"
            defaultValue="25"
            aria-labelledby="field-demo-seats-legend"
            aria-describedby="field-demo-seats-description"
          >
            {seats.map((seat) => (
              <Field key={seat.value} orientation="horizontal">
                <RadioGroupItem value={seat.value} id={`field-demo-seats-${seat.value}`} />
                <FieldLabel htmlFor={`field-demo-seats-${seat.value}`} className="font-normal">
                  {seat.label}
                </FieldLabel>
              </Field>
            ))}
          </RadioGroup>
        </FieldSet>
        <FieldSeparator>or</FieldSeparator>
        <FieldSet disabled>
          <FieldLegend variant="label">Join an existing team</FieldLegend>
          <FieldDescription>Invites are paused while your email is unverified.</FieldDescription>
          <Field>
            <FieldLabel htmlFor="field-demo-invite">Invite code</FieldLabel>
            <Input id="field-demo-invite" name="invite" placeholder="EVA-0000" />
          </Field>
        </FieldSet>
        <Field>
          <Button type="submit">Continue</Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

const demos: DemoMap = {
  field: FieldDemo,
  "field-validation": FieldValidationDemo,
  "field-horizontal": FieldHorizontalDemo,
  "field-fieldset": FieldFieldsetDemo,
};

export default demos;
