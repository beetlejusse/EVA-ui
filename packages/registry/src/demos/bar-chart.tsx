"use client";

import { ArrowUpRight01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { BarChart } from "@/components/ui/bar-chart";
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

const orders = [
  { day: "Mon", before: 412, now: 468 },
  { day: "Tue", before: 388, now: 451 },
  { day: "Wed", before: 430, now: 447 },
  { day: "Thu", before: 455, now: 532 },
  { day: "Fri", before: 561, now: 688 },
  { day: "Sat", before: 704, now: 811 },
  { day: "Sun", before: 642, now: 735 },
];

function BarChartDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <Card className="w-full max-w-2xl gap-4">
      <CardHeader>
        <CardDescription>Orders this week</CardDescription>
        <CardTitle className="font-semibold text-3xl tracking-tight">4,132</CardTitle>
        <CardAction className="flex items-center gap-2">
          <Badge variant="success">
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2.5} aria-hidden="true" />
            15% <span className="max-sm:hidden">on last week</span>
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
        <BarChart
          key={run}
          label="Orders by day, this week and last week"
          data={orders}
          x="day"
          series={[
            {
              key: "before",
              label: "Last week",
              color: "color-mix(in oklab, var(--muted-foreground) 45%, var(--card))",
            },
            { key: "now", label: "This week", color: "var(--chart-1)" },
          ]}
        />
      </CardContent>
    </Card>
  );
}

const tickets = [
  { month: "Jul", shipping: 84, payment: 41, returns: 62 },
  { month: "Aug", shipping: 91, payment: 38, returns: 57 },
  { month: "Sep", shipping: 76, payment: 44, returns: 49 },
  { month: "Oct", shipping: 102, payment: 29, returns: 53 },
  { month: "Nov", shipping: 158, payment: 46, returns: 71 },
  { month: "Dec", shipping: 121, payment: 33, returns: 98 },
];

function BarChartStackedDemo() {
  return (
    <Card className="w-full max-w-xl gap-4">
      <CardHeader>
        <CardDescription>Support tickets, second half</CardDescription>
        <CardTitle className="text-2xl tracking-tight">1,253</CardTitle>
      </CardHeader>
      <CardContent>
        <BarChart
          stacked
          showValues
          label="Support tickets by month and topic"
          data={tickets}
          x="month"
          series={[
            { key: "shipping", label: "Shipping" },
            { key: "payment", label: "Payment", color: "var(--chart-4)" },
            { key: "returns", label: "Returns", color: "var(--chart-2)" },
          ]}
          className="[--chart-surface:var(--card)]"
        />
      </CardContent>
    </Card>
  );
}

const channels = [
  { channel: "Organic search", revenue: 38400 },
  { channel: "Newsletter", revenue: 21750 },
  { channel: "Direct", revenue: 17200 },
  { channel: "Partner shops", revenue: 9860 },
  { channel: "Paid social", revenue: 6420 },
  { channel: "Referrals", revenue: 2310 },
];

const euros = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

function BarChartHorizontalDemo() {
  return (
    <Card className="w-full max-w-lg gap-3">
      <CardHeader>
        <CardDescription>Revenue by channel, November</CardDescription>
        <CardTitle className="text-2xl tracking-tight">€95,940</CardTitle>
      </CardHeader>
      <CardContent>
        <BarChart
          layout="horizontal"
          showValues
          grid={false}
          label="Revenue by channel in November"
          data={channels}
          x="channel"
          series={[{ key: "revenue", label: "Revenue", color: "var(--chart-4)" }]}
          formatValue={euros.format}
        />
      </CardContent>
    </Card>
  );
}

const demos: DemoMap = {
  "bar-chart": BarChartDemo,
  "bar-chart-stacked": BarChartStackedDemo,
  "bar-chart-horizontal": BarChartHorizontalDemo,
};

export default demos;
