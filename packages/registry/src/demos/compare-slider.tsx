"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { CompareSlider } from "@/components/ui/compare-slider";

import type { DemoMap } from "./types";

const day = {
  skyTop: "oklch(0.72 0.1 235)",
  skyLow: "oklch(0.93 0.04 85)",
  orb: "oklch(0.97 0.08 95)",
  far: "oklch(0.74 0.05 245)",
  near: "oklch(0.58 0.06 230)",
  trees: "oklch(0.42 0.07 165)",
  bank: "oklch(0.5 0.09 145)",
  lakeTop: "oklch(0.78 0.06 215)",
  lakeLow: "oklch(0.55 0.08 235)",
  glint: "oklch(0.96 0.04 90)",
  wall: "oklch(0.62 0.08 45)",
  shade: "oklch(0.5 0.07 42)",
  roof: "oklch(0.36 0.03 260)",
  glass: "oklch(0.82 0.04 225)",
  dock: "oklch(0.66 0.06 65)",
};

const night: typeof day = {
  skyTop: "oklch(0.2 0.05 275)",
  skyLow: "oklch(0.38 0.08 290)",
  orb: "oklch(0.95 0.02 95)",
  far: "oklch(0.31 0.06 282)",
  near: "oklch(0.25 0.05 278)",
  trees: "oklch(0.18 0.03 265)",
  bank: "oklch(0.21 0.03 250)",
  lakeTop: "oklch(0.32 0.07 285)",
  lakeLow: "oklch(0.17 0.04 275)",
  glint: "oklch(0.86 0.04 95)",
  wall: "oklch(0.27 0.03 40)",
  shade: "oklch(0.22 0.03 35)",
  roof: "oklch(0.15 0.02 265)",
  glass: "oklch(0.86 0.13 80)",
  dock: "oklch(0.29 0.03 50)",
};

/** A row of firs: x, height. */
const firs = Array.from({ length: 34 }, (_, i) => [i * 25 - 10, 34 + ((i * 37) % 29)] as const);
/** Scattered evenly without lining up: x, y, size. */
const stars = Array.from(
  { length: 48 },
  (_, i) =>
    [
      Math.round(((i * 0.754878) % 1) * 800),
      Math.round(((i * 0.56984) % 1) * 190),
      0.6 + (i % 3) * 0.45,
    ] as const
);

function LakeHouse({ at }: { at: "day" | "night" }) {
  const c = at === "day" ? day : night;
  const id = `compare-slider-demo-${at}`;
  return (
    <svg
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`A wooden house on a lake shore, by ${at}`}
      className="aspect-video w-full"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1">
          <stop stopColor={c.skyTop} />
          <stop offset="1" stopColor={c.skyLow} />
        </linearGradient>
        <linearGradient id={`${id}-lake`} x2="0" y2="1">
          <stop stopColor={c.lakeTop} />
          <stop offset="1" stopColor={c.lakeLow} />
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill={`url(#${id}-sky)`} />
      {at === "night"
        ? stars.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={c.glint} />)
        : null}
      {at === "day" ? (
        <circle cx="590" cy="104" r="38" fill={c.orb} />
      ) : (
        <path d="M595.5 66.4A38 38 0 1 1 558.6 125.4 35 35 0 0 0 595.5 66.4Z" fill={c.orb} />
      )}
      <path d="M0 232 92 148l70 52 104-104 118 112 82-60 96 82 92-70 146 116v60H0Z" fill={c.far} />
      <path d="M0 262 120 196l110 60 126-70 150 72 118-52 176 78v30H0Z" fill={c.near} />
      <path
        d={firs.map(([x, h]) => `M${x - 13} 300 ${x} ${300 - h} ${x + 13} 300Z`).join("")}
        fill={c.trees}
      />
      <rect y="298" width="800" height="152" fill={`url(#${id}-lake)`} />
      <g stroke={c.glint} strokeWidth="3" strokeLinecap="round" opacity="0.75">
        <path d="M552 318h76M566 334h58M544 350h40M604 350h36M572 368h44M556 388h30M600 388h18M580 410h22" />
      </g>
      {/* The near bank, the house, and its dock. */}
      <path
        d="M0 450V316c70-20 150-22 236-14 66 6 118 22 148 46-40 14-92 18-128 40-34 22-40 44-44 62Z"
        fill={c.bank}
      />
      <path
        d="M292 352h180v9H292ZM318 361h7v34h-7ZM380 361h7v30h-7ZM446 361h7v26h-7Z"
        fill={c.dock}
      />
      <path d="M96 222h172v104H96Z" fill={c.wall} />
      <path d="M96 222h60v104H96Z" fill={c.shade} />
      <path d="M78 226 172 160l114 66Z" fill={c.roof} />
      <path d="M232 170h18v36l-18-11Z" fill={c.roof} />
      <path d="M172 244h34v42h-34ZM216 244h34v42h-34ZM112 244h28v34h-28Z" fill={c.glass} />
      <path d="M187 244v42M233 244v42M172 264h78M126 244v34" stroke={c.roof} strokeWidth="2.5" />
      {at === "night" ? (
        <g stroke={c.glass} strokeWidth="3" strokeLinecap="round" opacity="0.5">
          <path d="M398 378h44M412 392h22M404 406h16" />
        </g>
      ) : null}
    </svg>
  );
}

function CompareSliderDemo() {
  return (
    <CompareSlider
      aria-label="Time of day"
      defaultValue={46}
      before={<LakeHouse at="day" />}
      after={<LakeHouse at="night" />}
      beforeLabel="14:00"
      afterLabel="23:00"
      className="w-full max-w-3xl"
    />
  );
}

/** One layout, drawn as a wireframe or as the finished interface. */
function Interface({ finished }: { finished: boolean }) {
  const line = { fill: "none", stroke: "var(--muted-foreground)", strokeOpacity: 0.55 };
  const box = finished ? { fill: "var(--card)", stroke: "var(--border)" } : line;
  const text = (share: number) =>
    finished
      ? { fill: "var(--foreground)", fillOpacity: share }
      : { fill: "var(--muted-foreground)", fillOpacity: 0.3 };
  const bars = [44, 62, 38, 78, 56, 92, 70, 104, 84, 118, 96, 132];
  return (
    <svg
      viewBox="0 0 720 420"
      role="img"
      aria-label={finished ? "The finished dashboard" : "A wireframe of a dashboard"}
      className="w-full bg-background"
    >
      {finished ? <rect width="150" height="420" fill="var(--card)" /> : null}
      <path d="M150.5 0v420" {...(finished ? { stroke: "var(--border)" } : line)} />
      <rect
        x="24"
        y="26"
        width="22"
        height="22"
        rx="6"
        {...(finished ? { fill: "var(--primary)" } : line)}
      />
      <rect x="56" y="32" width="58" height="10" rx="5" {...text(0.9)} />
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          {finished && row === 0 ? (
            <rect
              x="14"
              y="76"
              width="122"
              height="32"
              rx="8"
              fill="var(--primary)"
              fillOpacity="0.14"
            />
          ) : null}
          <circle
            cx="34"
            cy={92 + row * 38}
            r="6"
            {...(finished
              ? { fill: row === 0 ? "var(--primary)" : "var(--muted-foreground)" }
              : line)}
          />
          <rect
            x="52"
            y={88 + row * 38}
            width={[46, 62, 40, 56, 34][row]}
            height="8"
            rx="4"
            {...text(row === 0 ? 0.9 : 0.5)}
          />
        </g>
      ))}
      <rect x="178" y="30" width="130" height="16" rx="8" {...text(0.92)} />
      <rect
        x="600"
        y="24"
        width="92"
        height="28"
        rx="8"
        {...(finished ? { fill: "var(--primary)" } : line)}
      />
      <rect
        x="622"
        y="34"
        width="48"
        height="8"
        rx="4"
        fill={finished ? "var(--primary-foreground)" : "var(--muted-foreground)"}
        fillOpacity={finished ? 0.95 : 0.3}
      />
      {[0, 1, 2].map((card) => (
        <g key={card}>
          <rect x={178 + card * 175} y="76" width="163" height="84" rx="12" {...box} />
          <rect x={194 + card * 175} y="94" width="60" height="8" rx="4" {...text(0.45)} />
          <rect
            x={194 + card * 175}
            y="114"
            width={[84, 66, 74][card]}
            height="18"
            rx="9"
            {...text(0.92)}
          />
          <rect
            x={194 + card * 175}
            y="142"
            width="40"
            height="7"
            rx="3.5"
            {...(finished
              ? { fill: ["var(--chart-2)", "var(--chart-5)", "var(--chart-2)"][card] }
              : text(0.3))}
          />
        </g>
      ))}
      <rect x="178" y="176" width="338" height="220" rx="12" {...box} />
      <rect x="196" y="196" width="90" height="10" rx="5" {...text(0.85)} />
      {bars.map((height, i) => (
        <rect
          key={height}
          x={198 + i * 25.4}
          y={376 - height}
          width="15"
          height={height}
          rx="4"
          {...(finished ? { fill: "var(--primary)", fillOpacity: 0.35 + i * 0.055 } : line)}
        />
      ))}
      <rect x="528" y="176" width="163" height="220" rx="12" {...box} />
      <rect x="544" y="196" width="70" height="10" rx="5" {...text(0.85)} />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          <circle
            cx="556"
            cy={236 + row * 40}
            r="12"
            {...(finished ? { fill: `var(--chart-${row + 1})`, fillOpacity: 0.85 } : line)}
          />
          <rect
            x="578"
            y={227 + row * 40}
            width={[78, 60, 88, 68][row]}
            height="8"
            rx="4"
            {...text(0.8)}
          />
          <rect
            x="578"
            y={240 + row * 40}
            width={[50, 66, 42, 54][row]}
            height="7"
            rx="3.5"
            {...text(0.35)}
          />
        </g>
      ))}
    </svg>
  );
}

function CompareSliderWireframeDemo() {
  const [value, setValue] = React.useState(38);
  return (
    <div className="w-full max-w-2xl">
      <CompareSlider
        aria-label="Wireframe and finished interface"
        value={value}
        onValueChange={setValue}
        before={<Interface finished={false} />}
        after={<Interface finished />}
      />
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setValue(100)}>
          Wireframe
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(50)}>
          Side by side
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(0)}>
          Finished
        </Button>
      </div>
    </div>
  );
}

const receipt = [
  { text: ["Kaffebrenneriet", ""], tag: "Merchant" },
  { text: ["17.12.2026  08:42", ""], tag: "Date" },
  { text: ["2 Filter coffee", "84.00"], tag: "Item" },
  { text: ["1 Cardamom bun", "42.00"], tag: "Item" },
  { text: ["1 Oat porridge", "69.00"], tag: "Item" },
  { text: ["Total NOK", "195.00"], tag: "Total" },
  { text: ["Card **** 1815", ""], tag: "Payment" },
];

function Receipt({ parsed }: { parsed: boolean }) {
  return (
    <div
      className={
        parsed
          ? "bg-card px-6 py-7 font-mono text-card-foreground text-sm"
          : "bg-[oklch(0.96_0.012_85)] px-6 py-7 font-mono text-[oklch(0.35_0.02_60)] text-sm"
      }
    >
      {receipt.map((row) => (
        <p key={row.text[0]} className="flex h-11 items-center justify-between gap-2.5">
          <span
            className={parsed ? "rounded-md bg-primary/12 px-2 py-1 text-primary" : "px-2 py-1"}
          >
            {row.text[0]}
          </span>
          {parsed ? (
            <span className="me-auto font-sans text-muted-foreground text-xs">{row.tag}</span>
          ) : null}
          <span className="tabular-nums">{row.text[1]}</span>
        </p>
      ))}
    </div>
  );
}

function CompareSliderVerticalDemo() {
  return (
    <CompareSlider
      orientation="vertical"
      aria-label="Receipt and the data read from it"
      defaultValue={56}
      before={<Receipt parsed />}
      after={<Receipt parsed={false} />}
      className="w-full max-w-sm"
    />
  );
}

const demos: DemoMap = {
  "compare-slider": CompareSliderDemo,
  "compare-slider-wireframe": CompareSliderWireframeDemo,
  "compare-slider-vertical": CompareSliderVerticalDemo,
};

export default demos;
