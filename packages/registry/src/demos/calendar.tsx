"use client";

import * as React from "react";

import { Calendar, type DateRange } from "@/components/ui/calendar";

import type { DemoMap } from "./types";

/**
 * The demos pin "today" and the visible month so the server render and the
 * first client render are identical. In an app, leave `today` unset.
 */
const TODAY = new Date(2026, 11, 9);

const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

function CalendarDemo() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 17));

  return (
    <Calendar
      mode="single"
      today={TODAY}
      defaultMonth={TODAY}
      selected={date}
      onSelect={setDate}
      className="rounded-lg border shadow-xs"
      footer={date ? `Selected: ${longDate.format(date)}.` : "Pick a day."}
    />
  );
}

function CalendarRangeDemo() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 21),
    to: new Date(2027, 0, 4),
  });

  return (
    <Calendar
      mode="range"
      today={TODAY}
      defaultMonth={TODAY}
      numberOfMonths={2}
      selected={range}
      onSelect={setRange}
      className="rounded-lg border shadow-xs"
    />
  );
}

function CalendarDropdownDemo() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(1992, 5, 23));

  return (
    <Calendar
      mode="single"
      today={TODAY}
      captionLayout="dropdown"
      defaultMonth={date}
      startMonth={new Date(1940, 0)}
      endMonth={TODAY}
      disabled={{ after: TODAY }}
      selected={date}
      onSelect={setDate}
      className="rounded-lg border shadow-xs"
    />
  );
}

function CalendarDisabledDemo() {
  const [days, setDays] = React.useState<Date[] | undefined>([
    new Date(2026, 11, 15),
    new Date(2026, 11, 17),
  ]);
  const count = days?.length ?? 0;

  return (
    <Calendar
      mode="multiple"
      max={3}
      today={TODAY}
      defaultMonth={TODAY}
      showWeekNumber
      disabled={[{ before: TODAY }, { dayOfWeek: [0, 6] }]}
      selected={days}
      onSelect={setDays}
      className="rounded-lg border shadow-xs"
      footer={`${count} of 3 delivery days chosen. Weekends are unavailable.`}
    />
  );
}

const demos: DemoMap = {
  calendar: CalendarDemo,
  "calendar-range": CalendarRangeDemo,
  "calendar-dropdown": CalendarDropdownDemo,
  "calendar-disabled": CalendarDisabledDemo,
};

export default demos;
