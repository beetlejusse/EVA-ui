"use client";

import { ArrowUpRight01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AreaChart } from "@/components/ui/area-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { DemoMap } from "./types";

const revenue = [
  { month: "Jan", subscriptions: 31200, usage: 8400 },
  { month: "Feb", subscriptions: 32900, usage: 9100 },
  { month: "Mar", subscriptions: 34100, usage: 11800 },
  { month: "Apr", subscriptions: 33800, usage: 12600 },
  { month: "May", subscriptions: 36400, usage: 12200 },
  { month: "Jun", subscriptions: 39700, usage: 14900 },
  { month: "Jul", subscriptions: 41200, usage: 18300 },
  { month: "Aug", subscriptions: 42800, usage: 17600 },
  { month: "Sep", subscriptions: 46900, usage: 19400 },
  { month: "Oct", subscriptions: 49300, usage: 23800 },
  { month: "Nov", subscriptions: 53600, usage: 26100 },
  { month: "Dec", subscriptions: 57400, usage: 26800 },
];

const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const dollars = new Intl.NumberFormat("en-US", usd);
const shortDollars = new Intl.NumberFormat("en-US", { ...usd, notation: "compact" });

function AreaChartDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <Card className="w-full max-w-2xl gap-4">
      <CardHeader>
        <CardDescription>Recurring revenue</CardDescription>
        <CardTitle className="font-semibold text-3xl tracking-tight">$84,200</CardTitle>
        <CardAction className="flex items-center gap-2">
          <Badge variant="success">
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2.5} aria-hidden="true" />
            5.6% <span className="max-sm:hidden">in December</span>
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Replay"
            className="size-7 text-muted-foreground"
            onClick={() => setRun((value) => value + 1)}
          >
            <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} className="size-3.5" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <AreaChart
          key={run}
          label="Recurring revenue by month"
          data={revenue}
          x="month"
          series={[
            { key: "subscriptions", label: "Subscriptions" },
            { key: "usage", label: "Usage" },
          ]}
          formatValue={dollars.format}
          formatTick={shortDollars.format}
          className="[--chart-surface:var(--card)]"
        />
      </CardContent>
    </Card>
  );
}

const requests = [
  { hour: "00:00", europe: 210, america: 640, asia: 480 },
  { hour: "02:00", europe: 160, america: 520, asia: 610 },
  { hour: "04:00", europe: 190, america: 340, asia: 720 },
  { hour: "06:00", europe: 420, america: 210, asia: 760 },
  { hour: "08:00", europe: 810, america: 180, asia: 690 },
  { hour: "10:00", europe: 980, america: 260, asia: 540 },
  { hour: "12:00", europe: 940, america: 470, asia: 390 },
  { hour: "14:00", europe: 990, america: 720, asia: 260 },
  { hour: "16:00", europe: 870, america: 910, asia: 190 },
  { hour: "18:00", europe: 690, america: 960, asia: 170 },
  { hour: "20:00", europe: 560, america: 930, asia: 240 },
  { hour: "22:00", europe: 340, america: 810, asia: 360 },
];

function AreaChartStackedDemo() {
  return (
    <Card className="w-full max-w-2xl gap-4">
      <CardHeader>
        <CardTitle>Requests per second</CardTitle>
        <CardDescription>
          Somebody is always awake. Switch a region off to see the others.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AreaChart
          stacked
          label="Requests per second by region, over one day"
          data={requests}
          x="hour"
          series={[
            { key: "europe", label: "Europe" },
            { key: "america", label: "Americas", color: "var(--chart-4)" },
            { key: "asia", label: "Asia Pacific", color: "var(--chart-2)" },
          ]}
          className="[--chart-surface:var(--card)]"
        />
      </CardContent>
    </Card>
  );
}

const latency = [182, 176, 189, 204, 198, 187, 191, null, null, null, 246, 221, 203, 188, 179, 172];

function AreaChartGapsDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 @2xl:grid-cols-2">
      <Card className="gap-4">
        <CardHeader>
          <CardDescription>Checkout latency</CardDescription>
          <CardTitle className="text-2xl tracking-tight">172 ms</CardTitle>
        </CardHeader>
        <CardContent>
          <AreaChart
            curve="linear"
            height={190}
            yTicks={3}
            label="Median checkout latency by day in November"
            data={latency.map((value, i) => ({ day: `Nov ${i + 8}`, latency: value }))}
            x="day"
            series={[{ key: "latency", label: "Median", color: "var(--chart-2)" }]}
            formatValue={(value) => `${value} ms`}
            formatTick={String}
            className="[--chart-surface:var(--card)]"
          />
        </CardContent>
      </Card>
      <Card className="gap-4">
        <CardHeader>
          <CardDescription>Seats in use</CardDescription>
          <CardTitle className="text-2xl tracking-tight">48 of 50</CardTitle>
        </CardHeader>
        <CardContent>
          <AreaChart
            curve="step"
            height={190}
            yTicks={3}
            label="Seats in use by month"
            data={[12, 12, 18, 25, 25, 31, 40, 48].map((seats, i) => ({
              month: ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
              seats,
            }))}
            x="month"
            series={[{ key: "seats", label: "Seats", color: "var(--chart-4)" }]}
            className="[--chart-surface:var(--card)]"
          />
        </CardContent>
      </Card>
    </div>
  );
}

const demos: DemoMap = {
  "area-chart": AreaChartDemo,
  "area-chart-stacked": AreaChartStackedDemo,
  "area-chart-gaps": AreaChartGapsDemo,
};

export default demos;
