"use client";

import * as React from "react";

import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";

import type { DemoMap } from "./types";

const SEAT_PRICE = 12;

function NumberInputDemo() {
  const [seats, setSeats] = React.useState<number | null>(5);

  return (
    <div className="grid w-full max-w-44 gap-2">
      <Label htmlFor="number-input-demo-seats">Seats</Label>
      <NumberInput
        id="number-input-demo-seats"
        value={seats}
        onValueChange={setSeats}
        min={1}
        max={50}
        aria-describedby="number-input-demo-seats-hint"
      />
      <p id="number-input-demo-seats-hint" className="text-muted-foreground text-sm">
        {seats === null ? "Enter 1 to 50 seats." : `$${seats * SEAT_PRICE} per month`}
      </p>
    </div>
  );
}

function NumberInputDecimalDemo() {
  const [opacity, setOpacity] = React.useState<number | null>(0.3);

  return (
    <div className="grid w-full max-w-44 gap-4">
      <div className="grid gap-2">
        <Label htmlFor="number-input-demo-opacity">Opacity</Label>
        <NumberInput
          id="number-input-demo-opacity"
          value={opacity}
          onValueChange={setOpacity}
          min={0}
          max={1}
          step={0.1}
          largeStep={0.5}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="number-input-demo-price">Unit price (USD)</Label>
        <NumberInput
          id="number-input-demo-price"
          name="price"
          defaultValue={19.99}
          min={0}
          step={0.01}
          largeStep={1}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="number-input-demo-offset">Offset (px)</Label>
        <NumberInput id="number-input-demo-offset" defaultValue={-8} step={4} />
      </div>
    </div>
  );
}

function NumberInputSizesDemo() {
  return (
    <div className="grid w-full max-w-44 gap-4">
      <NumberInput size="sm" defaultValue={8} aria-label="Small" />
      <NumberInput defaultValue={9} aria-label="Default" />
      <NumberInput size="lg" defaultValue={10} aria-label="Large" />
      <NumberInput defaultValue={3} disabled aria-label="Disabled" />
      <NumberInput defaultValue={3} readOnly aria-label="Read only" />
      <div className="grid gap-2">
        <NumberInput
          defaultValue={0}
          min={0}
          aria-invalid="true"
          aria-label="Guests"
          aria-describedby="number-input-demo-guests-error"
        />
        <p id="number-input-demo-guests-error" className="text-destructive text-sm">
          Add at least one guest.
        </p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "number-input": NumberInputDemo,
  "number-input-decimal": NumberInputDecimalDemo,
  "number-input-sizes": NumberInputSizesDemo,
};

export default demos;
