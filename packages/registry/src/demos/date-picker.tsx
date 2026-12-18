"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { DatePicker, type DateRange, DateRangePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";

import type { DemoMap } from "./types";

function DatePickerDemo() {
  const [date, setDate] = React.useState<Date | null>(null);

  return (
    <div className="grid w-full max-w-xs gap-2">
      <DatePicker value={date} onValueChange={setDate} placeholder="Pick a due date" />
      <p className="text-muted-foreground text-sm">
        {date ? "Pick the same day again to clear it." : "No due date yet."}
      </p>
    </div>
  );
}

function nightsBetween(range: DateRange | null) {
  if (!range?.from || !range.to) return 0;
  return Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000);
}

function DatePickerRangeDemo() {
  const [stay, setStay] = React.useState<DateRange | null>({
    from: new Date(2027, 1, 11),
    to: new Date(2027, 1, 16),
  });
  const nights = nightsBetween(stay);

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label
        id="date-picker-demo-stay-label"
        htmlFor="date-picker-demo-stay"
        className="text-muted-foreground"
      >
        Stay
      </Label>
      <DateRangePicker
        id="date-picker-demo-stay"
        aria-labelledby="date-picker-demo-stay-label date-picker-demo-stay"
        value={stay}
        onValueChange={setStay}
        placeholder="Check-in – Check-out"
      />
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"}` : "Choose both dates."}
      </p>
    </div>
  );
}

const weekdayDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function DatePickerConstraintsDemo() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <div className="grid gap-2">
        <Label id="date-picker-demo-birth-label" htmlFor="date-picker-demo-birth">
          Date of birth
        </Label>
        <DatePicker
          id="date-picker-demo-birth"
          aria-labelledby="date-picker-demo-birth-label date-picker-demo-birth"
          defaultValue={new Date(1992, 5, 23)}
          calendarProps={{
            captionLayout: "dropdown",
            startMonth: new Date(1930, 0),
            disabled: { after: new Date() },
          }}
        />
      </div>
      <div className="grid gap-2">
        <Label id="date-picker-demo-delivery-label" htmlFor="date-picker-demo-delivery">
          Delivery day
        </Label>
        <DatePicker
          id="date-picker-demo-delivery"
          aria-labelledby="date-picker-demo-delivery-label date-picker-demo-delivery"
          placeholder="Weekdays only"
          formatDate={(date) => weekdayDate.format(date)}
          calendarProps={{ disabled: [{ before: new Date() }, { dayOfWeek: [0, 6] }] }}
        />
      </div>
    </div>
  );
}

function DatePickerFormDemo() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className="grid w-full max-w-sm gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        setSubmitted(JSON.stringify(data, null, 2));
      }}
    >
      <div className="grid gap-2">
        <Label id="date-picker-demo-start-label" htmlFor="date-picker-demo-start">
          Start date
        </Label>
        <DatePicker
          id="date-picker-demo-start"
          aria-labelledby="date-picker-demo-start-label date-picker-demo-start"
          name="start"
          defaultValue={new Date(2027, 0, 4)}
        />
      </div>
      <div className="grid gap-2">
        <Label id="date-picker-demo-leave-label" htmlFor="date-picker-demo-leave">
          Time off
        </Label>
        <DateRangePicker
          id="date-picker-demo-leave"
          aria-labelledby="date-picker-demo-leave-label date-picker-demo-leave"
          name="leave"
          defaultValue={{ from: new Date(2027, 2, 22), to: new Date(2027, 2, 26) }}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="ghost" onClick={() => setSubmitted(null)}>
          Reset
        </Button>
      </div>
      {submitted ? (
        <pre className="rounded-md bg-muted p-3 font-mono text-xs" aria-live="polite">
          {submitted}
        </pre>
      ) : null}
    </form>
  );
}

const demos: DemoMap = {
  "date-picker": DatePickerDemo,
  "date-picker-range": DatePickerRangeDemo,
  "date-picker-constraints": DatePickerConstraintsDemo,
  "date-picker-form": DatePickerFormDemo,
};

export default demos;
