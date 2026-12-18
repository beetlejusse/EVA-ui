"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import type { DemoMap } from "./types";

function TextareaDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="textarea-demo-message">Message</Label>
      <Textarea
        id="textarea-demo-message"
        name="message"
        placeholder="Tell us what you are building."
      />
    </div>
  );
}

function TextareaMaxHeightDemo() {
  const [comment, setComment] = React.useState("");

  return (
    <form
      className="grid w-full max-w-sm gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setComment("");
      }}
    >
      <Label htmlFor="textarea-demo-comment">Add a comment</Label>
      <Textarea
        id="textarea-demo-comment"
        name="comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Keep typing: the field grows, then scrolls."
        className="max-h-40"
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={comment.trim().length === 0}>
          Comment
        </Button>
      </div>
    </form>
  );
}

const BIO_LIMIT = 160;

function TextareaCounterDemo() {
  const [bio, setBio] = React.useState(
    "Mathematician and writer. I publish notes on the Analytical Engine."
  );
  const remaining = BIO_LIMIT - bio.length;

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="textarea-demo-bio">Bio</Label>
      <Textarea
        id="textarea-demo-bio"
        name="bio"
        value={bio}
        onChange={(event) => setBio(event.target.value)}
        maxLength={BIO_LIMIT}
        aria-describedby="textarea-demo-bio-count"
      />
      <p
        id="textarea-demo-bio-count"
        className="text-end text-muted-foreground text-xs tabular-nums"
      >
        {remaining} of {BIO_LIMIT} characters left
      </p>
    </div>
  );
}

function TextareaStatesDemo() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Textarea placeholder="Disabled" disabled aria-label="Disabled textarea" />
      <Textarea
        defaultValue="Read only: this release note has been published."
        readOnly
        aria-label="Read-only textarea"
      />
      <div className="grid gap-2">
        <Label htmlFor="textarea-demo-invalid">Reason for leaving</Label>
        <Textarea
          id="textarea-demo-invalid"
          defaultValue="Too"
          aria-invalid="true"
          aria-describedby="textarea-demo-invalid-message"
        />
        <p id="textarea-demo-invalid-message" className="text-destructive text-sm">
          Please write at least 20 characters.
        </p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  textarea: TextareaDemo,
  "textarea-max-height": TextareaMaxHeightDemo,
  "textarea-counter": TextareaCounterDemo,
  "textarea-states": TextareaStatesDemo,
};

export default demos;
