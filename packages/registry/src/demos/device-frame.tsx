"use client";

import { BrowserFrame, PhoneFrame } from "@/components/ui/device-frame";

import type { DemoMap } from "./types";

const runs = [
  { day: "Mon", km: 6.2 },
  { day: "Tue", km: 0 },
  { day: "Wed", km: 9.8 },
  { day: "Thu", km: 4.1 },
  { day: "Fri", km: 0 },
  { day: "Sat", km: 15.4 },
  { day: "Sun", km: 7.5 },
];

const history = [
  { name: "Lakeside loop", when: "Today", pace: "5:12 /km", km: "7.5 km" },
  { name: "Long and slow", when: "Yesterday", pace: "5:48 /km", km: "15.4 km" },
  { name: "Hill repeats", when: "Thursday", pace: "6:03 /km", km: "4.1 km" },
  { name: "Harbor and back", when: "Wednesday", pace: "5:20 /km", km: "9.8 km" },
  { name: "Easy start", when: "Monday", pace: "5:55 /km", km: "6.2 km" },
  { name: "Forest trail", when: "Sunday", pace: "6:20 /km", km: "11.0 km" },
  { name: "Track night", when: "Friday", pace: "4:31 /km", km: "5.6 km" },
];

/** Seconds per kilometer over the last run. */
const splits = [318, 311, 306, 309, 315, 303, 298];

/** The same training log, as a web page. */
function RunningWeb() {
  return (
    <div className="flex h-96 text-sm">
      <nav className="hidden w-40 shrink-0 border-e bg-muted/30 p-3 @lg:block">
        <p className="px-2 py-1.5 font-display font-semibold text-base tracking-tight">Stride</p>
        <ul className="mt-3 space-y-0.5">
          {["Overview", "Runs", "Routes", "Shoes", "Goals"].map((item, index) => (
            <li
              key={item}
              className={`rounded-md px-2 py-1.5 ${index === 0 ? "bg-primary/12 font-medium text-primary" : "text-muted-foreground"}`}
            >
              {item}
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0 flex-1 p-5 @lg:p-6 @lg:pe-36">
        <p className="font-display font-semibold text-xl tracking-tight">This week</p>
        <dl className="mt-4 grid grid-cols-3 gap-4">
          {[
            ["Distance", "43.0 km"],
            ["Time", "3 h 51"],
            ["Climb", "412 m"],
          ].map(([term, value]) => (
            <div key={term}>
              <dt className="text-muted-foreground text-xs">{term}</dt>
              <dd className="mt-0.5 font-medium text-lg tabular-nums tracking-tight">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex h-40 gap-3 border-b">
          {runs.map((run) => (
            <span
              key={run.day}
              className={`mt-auto flex-1 rounded-t-md ${run.km > 10 ? "bg-primary" : "bg-primary/35"}`}
              style={{ height: `${Math.max(run.km * 6.2, 2)}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex gap-3 text-center text-muted-foreground text-xs">
          {runs.map((run) => (
            <span key={run.day} className="flex-1">
              {run.day}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** And in a pocket. Text is sized in `cqi`, so it scales with the phone. */
function RunningPhone() {
  return (
    <div className="flex h-full flex-col px-[6cqi] pt-[3cqi] text-[4.4cqi] leading-snug">
      <p className="text-muted-foreground">Sunday</p>
      <p className="font-display font-semibold text-[8cqi] leading-tight tracking-tight">
        Lakeside loop
      </p>
      <svg
        viewBox="0 0 200 130"
        fill="none"
        aria-hidden="true"
        className="mt-[4cqi] w-full rounded-[5cqi] bg-primary/10 text-primary"
      >
        <path
          d="M70 62c18-20 62-22 74 0s-8 34-34 36-58-14-40-36Z"
          fill="currentColor"
          opacity="0.16"
        />
        <path
          d="M40 92c-10-34 12-66 58-70s72 22 66 54-34 38-66 38c-26 0-52-6-58-22Z"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle
          cx="40"
          cy="92"
          r="6.5"
          fill="var(--background)"
          stroke="currentColor"
          strokeWidth="4"
        />
      </svg>
      <dl className="mt-[5cqi] grid grid-cols-2 gap-y-[4cqi]">
        {[
          ["Distance", "7.52 km"],
          ["Time", "39:07"],
          ["Pace", "5:12 /km"],
          ["Heart rate", "148"],
        ].map(([term, value]) => (
          <div key={term}>
            <dt className="text-[3.8cqi] text-muted-foreground">{term}</dt>
            <dd className="font-medium text-[5.6cqi] tabular-nums tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-[6cqi] border-t pt-[4cqi]">
        <p className="text-[3.8cqi] text-muted-foreground">Splits</p>
        <div aria-hidden="true" className="mt-[2.5cqi] flex h-[20cqi] items-end gap-[1.6cqi]">
          {splits.map((seconds) => (
            <span
              key={seconds}
              className="flex-1 rounded-[1cqi] bg-primary/40 last:bg-primary"
              style={{ height: `${(330 - seconds) * 3}%` }}
            />
          ))}
        </div>
      </div>
      <p className="mt-auto mb-[3cqi] rounded-full bg-primary py-[3cqi] text-center font-medium text-primary-foreground">
        Save run
      </p>
    </div>
  );
}

function DeviceFrameDemo() {
  return (
    <div className="relative w-full max-w-3xl pb-10 @lg:pe-16">
      <BrowserFrame url="stride.evaui.dev/overview">
        <RunningWeb />
      </BrowserFrame>
      <PhoneFrame className="absolute end-0 bottom-0 w-28 @lg:w-48">
        <RunningPhone />
      </PhoneFrame>
    </div>
  );
}

function DeviceFramePlainDemo() {
  return (
    <BrowserFrame controls={false} url="evaui.dev/changelog" className="max-w-xl shadow-none">
      <ul className="divide-y px-6 text-sm">
        {[
          ["Device frames", "Browser and phone, drawn from your tokens."],
          ["Compare slider", "Drag, swipe, or use the arrow keys."],
          ["Coverflow", "Scroll-driven depth with native snapping."],
        ].map(([title, text]) => (
          <li key={title} className="py-4">
            <p className="font-medium">{title}</p>
            <p className="mt-0.5 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </BrowserFrame>
  );
}

function RunList() {
  return (
    <div className="px-[6cqi] pt-[3cqi] text-[4.4cqi] leading-snug">
      <p className="font-display font-semibold text-[8cqi] leading-tight tracking-tight">Runs</p>
      <ul className="mt-[3cqi] divide-y">
        {history.map((run) => (
          <li key={run.name} className="flex items-center justify-between gap-[3cqi] py-[3.6cqi]">
            <span className="min-w-0">
              <span className="block truncate font-medium">{run.name}</span>
              <span className="text-[3.8cqi] text-muted-foreground">
                {run.when}, {run.pace}
              </span>
            </span>
            <span className="shrink-0 tabular-nums">{run.km}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Poster() {
  return (
    <svg
      viewBox="0 0 300 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Lock screen with a path winding to the hills"
      className="absolute inset-0 size-full"
    >
      <rect width="300" height="640" fill="oklch(0.4 0.1 270)" />
      <circle cx="205" cy="210" r="46" fill="oklch(0.86 0.1 60)" />
      <path d="M0 330 80 250l70 60 70-84 80 90v330H0Z" fill="oklch(0.33 0.09 285)" />
      <path d="M0 420c60-50 120-44 170-20s90 10 130-30v280H0Z" fill="oklch(0.26 0.07 285)" />
      <path
        d="M120 640c10-60 90-70 96-112s-70-38-76-74 24-38 30-58"
        fill="none"
        stroke="oklch(0.86 0.1 60)"
        strokeWidth="12"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DeviceFramePhonesDemo() {
  return (
    <div className="flex w-full max-w-lg items-center justify-center gap-4 @lg:gap-8">
      <PhoneFrame className="max-w-56">
        <RunList />
      </PhoneFrame>
      <PhoneFrame bleed className="max-w-56 text-white">
        <Poster />
        <p className="relative pt-[24cqi] text-center font-medium text-[5cqi]">
          Sunday
          <span className="block font-display font-semibold text-[20cqi] leading-none tracking-tight">
            7.5 km
          </span>
        </p>
      </PhoneFrame>
    </div>
  );
}

const demos: DemoMap = {
  "device-frame": DeviceFrameDemo,
  "device-frame-plain": DeviceFramePlainDemo,
  "device-frame-phones": DeviceFramePhonesDemo,
};

export default demos;
