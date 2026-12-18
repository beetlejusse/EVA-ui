"use client";

import { PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Coverflow, CoverflowItem } from "@/components/ui/coverflow";

import type { DemoMap } from "./types";

const quarters = [0, 90, 180, 270, 90, 0, 270, 180, 180, 270, 0, 90, 270, 180, 90, 0];
const grid = Array.from({ length: 13 * 13 }, (_, i) => {
  const x = (i % 13) * 18 + 12;
  const y = Math.floor(i / 13) * 18 + 12;
  const near = Math.max(0, 1 - Math.hypot(x - 142, y - 98) / 125);
  return { x, y, r: Number((1.4 + near * 8.2).toFixed(2)) };
});

const records = [
  {
    title: "Night Ferry",
    artist: "Low Tide Choir",
    art: (
      <>
        <rect width="240" height="240" fill="oklch(0.26 0.06 262)" />
        <circle cx="166" cy="74" r="46" fill="oklch(0.94 0.04 90)" />
        <g stroke="oklch(0.94 0.04 90)" strokeLinecap="round">
          <path d="M0 140h240" strokeWidth="1" />
          <path d="M118 150h96" strokeWidth="2" />
          <path d="M130 162h78" strokeWidth="3" />
          <path d="M112 176h84" strokeWidth="4" />
          <path d="M136 192h58" strokeWidth="5" />
        </g>
        <text
          x="18"
          y="36"
          fill="oklch(0.94 0.04 90)"
          className="font-display font-semibold text-[19px]"
        >
          Night
        </text>
        <text
          x="18"
          y="56"
          fill="oklch(0.94 0.04 90)"
          className="font-display font-semibold text-[19px]"
        >
          Ferry
        </text>
        <text x="18" y="222" fill="oklch(0.94 0.04 90)" className="text-[10px]">
          Low Tide Choir
        </text>
      </>
    ),
  },
  {
    title: "Concrete Choir",
    artist: "Halden",
    art: (
      <>
        <rect width="240" height="240" fill="oklch(0.93 0.02 85)" />
        {quarters.map((turn, i) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: tiles of a fixed pattern
            key={i}
            d="M0 0h52a52 52 0 0 1-52 52Z"
            fill={i % 3 === 1 ? "oklch(0.58 0.21 28)" : "oklch(0.24 0.01 60)"}
            transform={`translate(${16 + (i % 4) * 52} ${16 + Math.floor(i / 4) * 46}) rotate(${turn} 26 23) scale(1 0.885)`}
          />
        ))}
        <text x="16" y="224" fill="oklch(0.24 0.01 60)" className="font-bold text-[11px]">
          Halden
        </text>
        <text x="224" y="224" textAnchor="end" fill="oklch(0.24 0.01 60)" className="text-[11px]">
          Concrete Choir
        </text>
      </>
    ),
  },
  {
    title: "Slow Signal",
    artist: "Orla Quist",
    art: (
      <>
        <rect width="240" height="240" fill="oklch(0.83 0.16 88)" />
        <g fill="none" stroke="oklch(0.22 0.03 70)">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((ring) => (
            <circle key={ring} cx="0" cy="240" r={ring * 24} strokeWidth={12 - ring * 1.1} />
          ))}
        </g>
        <text
          x="222"
          y="34"
          textAnchor="end"
          fill="oklch(0.22 0.03 70)"
          className="font-display font-bold text-[20px]"
        >
          Slow Signal
        </text>
        <text x="222" y="50" textAnchor="end" fill="oklch(0.22 0.03 70)" className="text-[10px]">
          Orla Quist
        </text>
      </>
    ),
  },
  {
    title: "Soft Machinery",
    artist: "Ida Sund",
    art: (
      <>
        <rect width="240" height="240" fill="oklch(0.9 0.045 10)" />
        <g fill="oklch(0.45 0.22 264)">
          {grid.map((dot) => (
            <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={dot.r} />
          ))}
        </g>
        <rect x="0" y="196" width="240" height="44" fill="oklch(0.45 0.22 264)" />
        <text
          x="14"
          y="223"
          fill="oklch(0.95 0.03 10)"
          className="font-display font-semibold text-[16px]"
        >
          Soft Machinery
        </text>
        <text x="226" y="223" textAnchor="end" fill="oklch(0.95 0.03 10)" className="text-[10px]">
          Ida Sund
        </text>
      </>
    ),
  },
  {
    title: "Tangerine Static",
    artist: "Night Bakery",
    art: (
      <>
        <rect width="240" height="240" fill="oklch(0.72 0.18 48)" />
        <g transform="rotate(-34 120 120)" fill="oklch(0.36 0.13 355)">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((bar) => (
            <rect key={bar} x="-80" y={-30 + bar * 32} width="400" height={3 + bar * 2.6} />
          ))}
        </g>
        <circle cx="72" cy="78" r="44" fill="oklch(0.95 0.04 85)" />
        <text
          x="72"
          y="76"
          textAnchor="middle"
          fill="oklch(0.36 0.13 355)"
          className="font-display font-bold text-[14px]"
        >
          Tangerine
        </text>
        <text
          x="72"
          y="92"
          textAnchor="middle"
          fill="oklch(0.36 0.13 355)"
          className="font-display font-bold text-[14px]"
        >
          Static
        </text>
      </>
    ),
  },
  {
    title: "Paper Moons",
    artist: "Etta Kove",
    art: (
      <>
        <rect width="240" height="240" fill="oklch(0.33 0.06 165)" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((phase) => {
          const x = 52 + (phase % 3) * 68;
          const y = 52 + Math.floor(phase / 3) * 56;
          const curve = 22 - phase * 5.5;
          return (
            <g key={phase}>
              <circle cx={x} cy={y} r="22" fill="oklch(0.4 0.06 165)" />
              <path
                d={`M${x} ${y - 22}a22 22 0 0 1 0 44A${Math.abs(curve)} 22 0 0 ${curve > 0 ? 0 : 1} ${x} ${y - 22}Z`}
                fill="oklch(0.95 0.05 110)"
              />
            </g>
          );
        })}
        <text
          x="120"
          y="220"
          textAnchor="middle"
          fill="oklch(0.95 0.05 110)"
          className="font-display font-medium text-[15px]"
        >
          Paper Moons
        </text>
      </>
    ),
  },
  {
    title: "North Window",
    artist: "The Ferrymen",
    art: (
      <>
        <rect width="240" height="240" fill="oklch(0.88 0.05 200)" />
        {[0, 1, 2, 3, 4, 5].map((pane) => (
          <path
            key={pane}
            d={`M${30 + pane * 16} 240V${112 + pane * 14}a${90 - pane * 16} ${90 - pane * 16} 0 0 1 ${180 - pane * 32} 0V240Z`}
            fill={`oklch(${0.78 - pane * 0.1} ${0.07 + pane * 0.012} ${212 + pane * 8})`}
          />
        ))}
        <text
          x="14"
          y="28"
          fill="oklch(0.3 0.08 250)"
          className="font-display font-semibold text-[15px]"
        >
          North Window
        </text>
        <text x="226" y="28" textAnchor="end" fill="oklch(0.3 0.08 250)" className="text-[10px]">
          The Ferrymen
        </text>
      </>
    ),
  },
];

function CoverflowDemo() {
  const [index, setIndex] = React.useState(3);
  return (
    <Coverflow
      aria-label="Records"
      defaultIndex={3}
      onIndexChange={setIndex}
      controls
      caption={
        <>
          <p className="font-medium">{records[index]?.title}</p>
          <p className="text-muted-foreground text-sm">{records[index]?.artist}</p>
        </>
      }
    >
      {records.map((record) => (
        <CoverflowItem key={record.title}>
          <svg
            viewBox="0 0 240 240"
            role="img"
            aria-label={`${record.title} by ${record.artist}`}
            className="block w-full rounded-md shadow-xl [direction:ltr]"
          >
            {record.art}
          </svg>
        </CoverflowItem>
      ))}
    </Coverflow>
  );
}

const specimens = [
  {
    glyph: "Rag",
    className: "font-bold font-display tracking-tighter",
    name: "Display",
    style: "Bold",
  },
  { glyph: "&", className: "font-sans font-light", name: "Text", style: "Light" },
  { glyph: "0;", className: "font-mono font-medium", name: "Code", style: "Medium" },
  { glyph: "Qq", className: "font-display font-light", name: "Display", style: "Light" },
  {
    glyph: "fi",
    className: "font-sans font-semibold italic",
    name: "Text",
    style: "Semibold italic",
  },
];

function CoverflowAngleDemo() {
  return (
    <Coverflow aria-label="Type specimens" itemWidth={210} rotate={22} defaultIndex={2}>
      {specimens.map((specimen) => (
        <CoverflowItem key={specimen.glyph}>
          <div className="flex aspect-[3/4] flex-col justify-between rounded-xl border bg-card p-5">
            <p className="flex justify-between text-sm">
              {specimen.name}
              <span className="text-muted-foreground">{specimen.style}</span>
            </p>
            <p className={`text-8xl leading-none ${specimen.className}`}>{specimen.glyph}</p>
          </div>
        </CoverflowItem>
      ))}
    </Coverflow>
  );
}

const talks = [
  {
    title: "Reading code out loud",
    by: "Grace Hopper",
    time: "24:10",
    tone: "var(--chart-1)",
    path: "M60 190V70h60l40 40v80M120 190v-60h100",
  },
  {
    title: "Orbits on paper",
    by: "Katherine Johnson",
    time: "31:42",
    tone: "var(--chart-2)",
    path: "M50 130a90 40 0 1 1 180 0 90 40 0 1 1-180 0M140 40a40 90 0 1 1 0 180 40 90 0 1 1 0-180",
  },
  {
    title: "Notes on an engine",
    by: "Ada Lovelace",
    time: "18:05",
    tone: "var(--chart-3)",
    path: "M60 60h40v40H60ZM120 60h40v40h-40ZM180 60h40v40h-40ZM60 120h40v40H60ZM120 120h40v40h-40ZM60 180h40",
  },
  {
    title: "Hopping frequencies",
    by: "Hedy Lamarr",
    time: "27:33",
    tone: "var(--chart-5)",
    path: "M40 160h40V80h40v120h40V110h40v60h40",
  },
];

function CoverflowFlatDemo() {
  return (
    <Coverflow aria-label="Talks" itemWidth={340} rotate={0} defaultIndex={1} controls>
      {talks.map((talk) => (
        <CoverflowItem key={talk.title}>
          <a
            href={`#coverflow-demo-${talk.title.split(" ")[0]?.toLowerCase()}`}
            className="relative flex aspect-video flex-col justify-end overflow-hidden rounded-xl border p-5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
            style={{ backgroundColor: `color-mix(in oklab, ${talk.tone} 16%, var(--card))` }}
          >
            <svg
              viewBox="0 0 280 240"
              aria-hidden="true"
              fill="none"
              stroke={talk.tone}
              strokeWidth="7"
              strokeLinejoin="round"
              className="-right-4 -top-8 absolute h-44"
            >
              <path d={talk.path} />
            </svg>
            <span className="relative font-display font-semibold text-xl tracking-tight">
              {talk.title}
            </span>
            <span className="relative mt-1 flex items-center gap-2 text-muted-foreground text-sm">
              <HugeiconsIcon icon={PlayIcon} strokeWidth={2} className="size-3.5" />
              {talk.by}, {talk.time}
            </span>
          </a>
        </CoverflowItem>
      ))}
    </Coverflow>
  );
}

const demos: DemoMap = {
  coverflow: CoverflowDemo,
  "coverflow-angle": CoverflowAngleDemo,
  "coverflow-flat": CoverflowFlatDemo,
};

export default demos;
