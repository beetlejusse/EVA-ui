"use client";

import {
  Alert02Icon,
  Comment01Icon,
  GitMergeIcon,
  Rocket01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";

import type { DemoMap } from "./types";

const activity = [
  {
    id: "deploy",
    icon: Rocket01Icon,
    variant: "success",
    title: "Deployed v0.5.0 to production",
    description: "All 212 checks passed. The registry rebuilt in 48 seconds.",
    time: "12 minutes ago",
    dateTime: "2026-03-12T10:48",
  },
  {
    id: "merge",
    icon: GitMergeIcon,
    variant: "primary",
    title: "Grace Hopper merged #482",
    description: "Add the carousel component with dots and keyboard support.",
    time: "1 hour ago",
    dateTime: "2026-03-12T10:02",
  },
  {
    id: "comment",
    icon: Comment01Icon,
    variant: "default",
    title: "Ada Lovelace commented on #482",
    description: "Looks good. Can the arrow keys respect right-to-left layouts too?",
    time: "3 hours ago",
    dateTime: "2026-03-12T08:15",
  },
  {
    id: "failure",
    icon: Alert02Icon,
    variant: "destructive",
    title: "Build failed on main",
    description: "A type error in the table demo stopped the pipeline.",
    time: "Yesterday",
    dateTime: "2026-03-11T17:30",
  },
] as const;

function TimelineDemo() {
  return (
    <Timeline className="w-full max-w-md" aria-label="Recent activity">
      {activity.map((event) => (
        <TimelineItem key={event.id}>
          <TimelineIndicator variant={event.variant}>
            <HugeiconsIcon icon={event.icon} strokeWidth={2} />
          </TimelineIndicator>
          <TimelineConnector />
          <TimelineContent>
            <div className="flex items-baseline justify-between gap-3">
              <TimelineTitle className="min-w-0 truncate">{event.title}</TimelineTitle>
              <TimelineTime dateTime={event.dateTime} className="shrink-0">
                {event.time}
              </TimelineTime>
            </div>
            <TimelineDescription>{event.description}</TimelineDescription>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}

const orderSteps = [
  {
    title: "Order placed",
    description: "We received your order and sent a receipt to ada@evaui.dev.",
    time: "Mar 9, 9:24 AM",
    dateTime: "2026-03-09T09:24",
    state: "completed",
  },
  {
    title: "Packed",
    description: "Your items left the warehouse in Rotterdam.",
    time: "Mar 10, 2:05 PM",
    dateTime: "2026-03-10T14:05",
    state: "completed",
  },
  {
    title: "Out for delivery",
    description: "The courier has 6 stops before yours.",
    time: "Today, 8:40 AM",
    dateTime: "2026-03-12T08:40",
    state: "current",
  },
  {
    title: "Delivered",
    description: "Expected today before 6:00 PM.",
    time: undefined,
    dateTime: undefined,
    state: "upcoming",
  },
] as const;

const stateLabel = {
  completed: "Completed",
  current: "In progress",
  upcoming: "Not started",
} as const;

function TimelineOrderDemo() {
  return (
    <Timeline className="w-full max-w-sm" aria-label="Order status">
      {orderSteps.map((step) => (
        <TimelineItem key={step.title} aria-current={step.state === "current" ? "step" : undefined}>
          {step.state === "completed" ? (
            <TimelineIndicator variant="primary">
              <HugeiconsIcon icon={Tick02Icon} strokeWidth={3} />
            </TimelineIndicator>
          ) : step.state === "current" ? (
            <TimelineIndicator variant="outline" className="border-2 border-primary text-primary">
              <span className="size-2 rounded-full bg-current motion-safe:animate-pulse" />
            </TimelineIndicator>
          ) : (
            <TimelineIndicator variant="outline">
              <span className="size-1.5 rounded-full bg-muted-foreground/40" />
            </TimelineIndicator>
          )}
          <TimelineConnector className={step.state === "completed" ? "bg-primary" : undefined} />
          <TimelineContent>
            <TimelineTitle
              className={step.state === "upcoming" ? "text-muted-foreground" : undefined}
            >
              {step.title}
              <span className="sr-only">: {stateLabel[step.state]}</span>
            </TimelineTitle>
            {step.time ? <TimelineTime dateTime={step.dateTime}>{step.time}</TimelineTime> : null}
            <TimelineDescription>{step.description}</TimelineDescription>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}

const milestones = [
  { title: "Kickoff", date: "Jan 12", dateTime: "2026-01-12", state: "completed" },
  { title: "Beta", date: "Feb 9", dateTime: "2026-02-09", state: "completed" },
  { title: "Release candidate", date: "Mar 16", dateTime: "2026-03-16", state: "current" },
  { title: "Stable", date: "Apr 6", dateTime: "2026-04-06", state: "upcoming" },
] as const;

function TimelineHorizontalDemo() {
  return (
    <div className="w-full max-w-2xl overflow-x-auto p-1">
      <Timeline orientation="horizontal" className="min-w-md" aria-label="Release plan">
        {milestones.map((milestone) => (
          <TimelineItem
            key={milestone.title}
            aria-current={milestone.state === "current" ? "step" : undefined}
          >
            <TimelineIndicator variant={milestone.state === "upcoming" ? "outline" : "primary"} />
            <TimelineConnector
              className={milestone.state === "completed" ? "bg-primary" : undefined}
            />
            <TimelineContent>
              <TimelineTitle
                className={
                  milestone.state === "upcoming" ? "truncate text-muted-foreground" : "truncate"
                }
              >
                {milestone.title}
                <span className="sr-only">: {stateLabel[milestone.state]}</span>
              </TimelineTitle>
              <TimelineTime dateTime={milestone.dateTime}>{milestone.date}</TimelineTime>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  );
}

const demos: DemoMap = {
  timeline: TimelineDemo,
  "timeline-order": TimelineOrderDemo,
  "timeline-horizontal": TimelineHorizontalDemo,
};

export default demos;
