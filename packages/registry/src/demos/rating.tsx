"use client";

import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";

import type { DemoMap } from "./types";

const captions = ["Not rated yet", "Poor", "Fair", "Good", "Very good", "Excellent"];

function RatingDemo() {
  const [value, setValue] = React.useState(4);

  return (
    <div className="flex flex-col items-center gap-2">
      <span id="rating-demo-label" className="font-medium text-sm">
        How would you rate evaui?
      </span>
      <Rating value={value} onValueChange={setValue} aria-labelledby="rating-demo-label" />
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {captions[value]}
      </p>
    </div>
  );
}

function RatingHalfDemo() {
  const [value, setValue] = React.useState(3.5);

  return (
    <div className="flex flex-col items-center gap-2">
      <Rating
        value={value}
        onValueChange={setValue}
        allowHalf
        allowClear
        size="lg"
        aria-label="Documentation quality"
      />
      <p className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
        {value > 0 ? `${value} out of 5` : "No rating. Pick a star to rate."}
      </p>
    </div>
  );
}

const reviews = [
  {
    author: "Grace Hopper",
    rating: 5,
    text: "Dropped the components into our dashboard in an afternoon.",
  },
  {
    author: "Ada Lovelace",
    rating: 4,
    text: "Thoughtful keyboard support. I would like more chart examples.",
  },
];

function RatingReadOnlyDemo() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <div className="flex items-center gap-3">
        <span className="font-semibold text-3xl tabular-nums">4.3</span>
        <div className="grid gap-1">
          <Rating value={4.3} readOnly size="lg" />
          <span className="text-muted-foreground text-xs">Based on 128 reviews</span>
        </div>
      </div>
      <ul className="grid gap-4">
        {reviews.map((review) => (
          <li key={review.author} className="grid gap-1">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-sm">{review.author}</span>
              <Rating value={review.rating} readOnly size="sm" />
            </div>
            <p className="text-muted-foreground text-sm">{review.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RatingFormDemo() {
  const [result, setResult] = React.useState<{ ok: boolean; text: string } | null>(null);

  return (
    <form
      className="grid w-full max-w-sm gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const score = Number(data.get("score"));
        setResult(
          score > 0
            ? { ok: true, text: `Thanks. You sent ${score} of 5 hearts.` }
            : { ok: false, text: "Pick at least one heart before sending." }
        );
      }}
      onReset={() => setResult(null)}
    >
      <div className="grid gap-2">
        <span id="rating-demo-form-label" className="font-medium text-sm">
          How much did you enjoy the workshop?
        </span>
        <Rating
          name="score"
          allowClear
          icon={<HugeiconsIcon icon={FavouriteIcon} strokeWidth={1.5} />}
          aria-labelledby="rating-demo-form-label"
          getItemLabel={(value) => (value === 1 ? "1 heart" : `${value} hearts`)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="rating-demo-form-comment">Anything we should change?</Label>
        <Textarea id="rating-demo-form-comment" name="comment" placeholder="Optional" />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          Send feedback
        </Button>
        <Button type="reset" size="sm" variant="ghost">
          Reset
        </Button>
      </div>
      {result ? (
        <p
          role={result.ok ? "status" : "alert"}
          className={result.ok ? "text-muted-foreground text-sm" : "text-destructive text-sm"}
        >
          {result.text}
        </p>
      ) : null}
    </form>
  );
}

const demos: DemoMap = {
  rating: RatingDemo,
  "rating-half": RatingHalfDemo,
  "rating-read-only": RatingReadOnlyDemo,
  "rating-form": RatingFormDemo,
};

export default demos;
