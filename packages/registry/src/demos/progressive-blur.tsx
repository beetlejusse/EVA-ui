"use client";

import { ProgressiveBlur } from "@/components/ui/progressive-blur";

import type { DemoMap } from "./types";

const songs = [
  { name: "Paper Lanterns", artist: "Low Tide Choir", length: "3:42", hue: 25 },
  { name: "Northbound", artist: "Etta Kove", length: "4:08", hue: 250 },
  { name: "Glass Harbor", artist: "The Ferrymen", length: "2:57", hue: 190 },
  { name: "Second Wind", artist: "Marlow and Finch", length: "3:21", hue: 90 },
  { name: "Copper Wire", artist: "Ida Sund", length: "5:16", hue: 55 },
  { name: "Halfway House", artist: "Night Bakery", length: "3:03", hue: 340 },
  { name: "Slow Signal", artist: "Orla Quist", length: "4:44", hue: 155 },
  { name: "Rooftop Weather", artist: "Low Tide Choir", length: "3:36", hue: 285 },
  { name: "Two Left Shoes", artist: "The Ferrymen", length: "2:29", hue: 70 },
  { name: "Salt and Static", artist: "Etta Kove", length: "3:58", hue: 215 },
  { name: "Understudy", artist: "Ida Sund", length: "4:20", hue: 10 },
  { name: "Last Tram Home", artist: "Night Bakery", length: "6:02", hue: 130 },
];

function ProgressiveBlurDemo() {
  return (
    <div className="relative h-[26rem] w-full max-w-sm overflow-hidden rounded-2xl border bg-card">
      <ul
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
        tabIndex={0}
        aria-label="Recently played"
        className="h-full overflow-y-auto px-3 pt-20 pb-20 outline-none"
      >
        {songs.map((song, index) => (
          <li key={song.name} className="flex items-center gap-3 rounded-lg px-2 py-2">
            <span
              aria-hidden="true"
              className="relative size-11 shrink-0 overflow-hidden rounded-md"
              style={{ backgroundColor: `oklch(0.62 0.16 ${song.hue})` }}
            >
              <span
                className="absolute size-full rounded-full"
                style={{
                  backgroundColor: `oklch(0.86 0.11 ${song.hue + 40})`,
                  translate: `${(index % 3) * 28 - 10}% ${(index % 4) * 18 + 20}%`,
                }}
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-sm">{song.name}</span>
              <span className="block truncate text-muted-foreground text-sm">{song.artist}</span>
            </span>
            <span className="text-muted-foreground text-sm tabular-nums">{song.length}</span>
          </li>
        ))}
      </ul>
      <ProgressiveBlur side="top" blur={16} className="h-24 bg-linear-to-b from-card/80" />
      <h3 className="pointer-events-none absolute inset-x-5 top-5 font-display font-semibold text-xl tracking-tight">
        Recently played
      </h3>
      <ProgressiveBlur className="h-32" />
    </div>
  );
}

/** One contour of the near hill, `drop` pixels below its ridge. */
const nearHill = (drop: number) =>
  `M-10 ${282 + drop}C90 ${214 + drop} 190 ${232 + drop * 0.92} 300 ${276 + drop}S520 ${330 + drop * 0.9} 650 ${250 + drop * 1.08}`;
/** And of the one behind it. */
const farHill = (drop: number) =>
  `M-10 ${246 + drop}C70 ${262 + drop} 180 ${258 + drop} 290 ${214 + drop * 1.1}S480 ${172 + drop * 1.2} 650 ${222 + drop}`;

function Terraces() {
  return (
    <svg
      viewBox="0 0 640 420"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Terraced tea fields under a low sun"
      className="size-full"
    >
      <defs>
        <linearGradient id="progressive-blur-demo-sky" x2="0" y2="1">
          <stop stopColor="oklch(0.74 0.11 25)" />
          <stop offset="0.55" stopColor="oklch(0.9 0.09 75)" />
        </linearGradient>
      </defs>
      <rect width="640" height="420" fill="url(#progressive-blur-demo-sky)" />
      <circle cx="452" cy="118" r="44" fill="oklch(0.97 0.07 95)" />
      <path
        d="M0 206 96 132l58 46 84-76 92 88 74-50 96 70 70-44 70 40v220H0Z"
        fill="oklch(0.66 0.09 10)"
      />
      <path d="M0 236 80 190l90 34 110-52 100 48 120-46 140 58v200H0Z" fill="oklch(0.5 0.08 350)" />
      <path d={`${farHill(0)}V420H-10Z`} fill="oklch(0.6 0.13 130)" />
      <g fill="none" stroke="oklch(0.48 0.12 140)" strokeWidth="5">
        {[12, 25, 39, 54, 70, 87].map((drop) => (
          <path key={drop} d={farHill(drop)} />
        ))}
      </g>
      <path d={`${nearHill(0)}V420H-10Z`} fill="oklch(0.53 0.13 145)" />
      <g fill="none" stroke="oklch(0.36 0.09 155)" strokeWidth="9">
        {[18, 38, 60, 84, 110, 138, 168].map((drop) => (
          <path key={drop} d={nearHill(drop)} />
        ))}
      </g>
      {/* Two pickers with their baskets. */}
      <g>
        <path d="M186 292v-26" stroke="oklch(0.9 0.1 85)" strokeWidth="9" strokeLinecap="round" />
        <circle cx="186" cy="253" r="7" fill="oklch(0.42 0.06 50)" />
        <path d="M177 250q9-13 18 0Z" fill="oklch(0.62 0.2 25)" />
        <path d="M214 300v-24" stroke="oklch(0.6 0.19 25)" strokeWidth="9" strokeLinecap="round" />
        <circle cx="214" cy="264" r="7" fill="oklch(0.42 0.06 50)" />
        <path d="M205 261q9-13 18 0Z" fill="oklch(0.95 0.04 90)" />
      </g>
    </svg>
  );
}

function ProgressiveBlurImageDemo() {
  return (
    <figure className="relative aspect-[4/3] w-full max-w-lg [clip-path:inset(0_round_1.25rem)]">
      <Terraces />
      <ProgressiveBlur blur={32} className="h-[46%] bg-linear-to-t from-black/45" />
      <figcaption className="absolute inset-x-6 bottom-5 text-white">
        <p className="font-display font-semibold text-2xl tracking-tight">The morning pick</p>
        <p className="mt-1 text-sm text-white/80">Munnar, 6:20. The first leaves go by noon.</p>
      </figcaption>
    </figure>
  );
}

const paints = [
  { name: "Brick", color: "oklch(0.55 0.15 35)" },
  { name: "Marigold", color: "oklch(0.8 0.16 80)" },
  { name: "Fern", color: "oklch(0.6 0.13 145)" },
  { name: "Lagoon", color: "oklch(0.62 0.1 205)" },
  { name: "Denim", color: "oklch(0.48 0.1 255)" },
  { name: "Fig", color: "oklch(0.42 0.11 340)" },
  { name: "Clay", color: "oklch(0.72 0.08 45)" },
  { name: "Moss", color: "oklch(0.5 0.08 120)" },
];

function ProgressiveBlurSidesDemo() {
  return (
    <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border bg-card">
      <ul
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
        tabIndex={0}
        aria-label="Paint samples"
        className="flex gap-3 overflow-x-auto px-24 py-6 outline-none"
      >
        {paints.map((paint) => (
          <li key={paint.name} className="w-28 shrink-0">
            <span
              aria-hidden="true"
              className="block aspect-[4/5] rounded-lg"
              style={{ backgroundColor: paint.color }}
            />
            <span className="mt-2 block font-medium text-sm">{paint.name}</span>
          </li>
        ))}
      </ul>
      <ProgressiveBlur side="start" blur={16} />
      <ProgressiveBlur side="end" blur={16} />
    </div>
  );
}

const demos: DemoMap = {
  "progressive-blur": ProgressiveBlurDemo,
  "progressive-blur-image": ProgressiveBlurImageDemo,
  "progressive-blur-sides": ProgressiveBlurSidesDemo,
};

export default demos;
