"use client";

import { TiltCard, TiltLayer } from "@/components/ui/tilt-card";

import type { DemoMap } from "./types";

/** Ellipses turned around one point, like the engraving on a banknote. */
const rosette = Array.from({ length: 18 }, (_, i) => i * 10);

function TiltCardDemo() {
  return (
    <TiltCard className="flex aspect-[1.586] w-full max-w-sm flex-col justify-between rounded-2xl p-6 text-white">
      <div className="absolute inset-0 overflow-hidden rounded-[inherit] bg-[linear-gradient(120deg,oklch(0.27_0.07_285),oklch(0.17_0.03_280)_55%,oklch(0.24_0.08_300))] ring-1 ring-white/15 ring-inset">
        <svg viewBox="0 0 384 242" aria-hidden="true" className="size-full" fill="none">
          <g stroke="white" strokeOpacity="0.13">
            {rosette.map((turn) => (
              <ellipse
                key={turn}
                cx="300"
                cy="112"
                rx="190"
                ry="70"
                transform={`rotate(${turn} 300 112)`}
              />
            ))}
          </g>
        </svg>
      </div>
      <TiltLayer depth={26} className="relative flex items-start justify-between">
        <p className="font-display font-semibold text-lg leading-none tracking-tight">
          Analytical Society
        </p>
        <p className="text-white/70 text-xs">Founding member</p>
      </TiltLayer>
      <TiltLayer depth={36} className="relative">
        <svg viewBox="0 0 44 34" aria-hidden="true" className="h-8 w-auto">
          <rect width="44" height="34" rx="6" fill="oklch(0.86 0.06 88)" />
          <path
            d="M0 11.5h13.5M0 22.5h13.5M30.5 11.5H44M30.5 22.5H44M13.5 0v34M30.5 0v34M13.5 17h17"
            stroke="oklch(0.45 0.05 80)"
            strokeWidth="1.1"
            fill="none"
          />
        </svg>
      </TiltLayer>
      <TiltLayer depth={30} className="relative flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[0.95rem] tabular-nums tracking-[0.14em]">1815 1210 0001</p>
          <p className="mt-2 font-medium text-sm">Ada Lovelace</p>
        </div>
        <p className="text-right text-white/70 text-xs">
          Valid until
          <span className="block font-medium text-sm text-white tabular-nums">12 / 29</span>
        </p>
      </TiltLayer>
    </TiltCard>
  );
}

function TiltCardPosterDemo() {
  return (
    <TiltCard
      max={14}
      glare={0.7}
      className="flex aspect-[3/4] w-full max-w-72 flex-col justify-between rounded-xl p-6 text-[oklch(0.96_0.03_90)]"
    >
      <div className="absolute inset-0 overflow-hidden rounded-[inherit] bg-[linear-gradient(oklch(0.3_0.07_235),oklch(0.44_0.09_212)_46%,oklch(0.25_0.06_240)_46.3%)]">
        <svg
          viewBox="0 0 288 384"
          aria-hidden="true"
          className="size-full"
          stroke="oklch(0.78 0.16 45)"
          strokeWidth="5"
          strokeLinecap="round"
        >
          {/* The sun, broken up on the water. */}
          <path d="M88 190h132M106 204h104M84 218h72M172 218h34M114 232h76M130 246h40" />
        </svg>
      </div>
      <TiltLayer depth={28} className="-translate-x-1/2 absolute bottom-[54%] left-1/2 w-[48%]">
        <svg viewBox="0 0 132 66" aria-hidden="true" className="block">
          <path d="M0 66a66 66 0 1 1 132 0Z" fill="oklch(0.78 0.16 45)" />
        </svg>
      </TiltLayer>
      <TiltLayer depth={40} className="relative flex justify-between font-medium text-xs">
        <span>Harbor Stage</span>
        <span>21 June, 20:00</span>
      </TiltLayer>
      <TiltLayer depth={64} className="relative">
        <p className="font-bold font-display text-6xl leading-[0.82] tracking-tighter">
          Late
          <br />
          Swim
        </p>
      </TiltLayer>
    </TiltCard>
  );
}

const checks = [
  { name: "Contrast", share: 100 },
  { name: "Keyboard", share: 92 },
  { name: "Screen reader", share: 78 },
];

function TiltCardInterfaceDemo() {
  return (
    <TiltCard
      reverse
      max={6}
      perspective={1200}
      scale={1}
      glare={0.3}
      className="w-full max-w-sm rounded-xl border bg-card p-6 text-card-foreground"
    >
      <TiltLayer depth={24} className="flex items-center justify-between">
        <h3 className="font-medium">Accessibility audit</h3>
        <span className="rounded-full bg-primary/12 px-2.5 py-1 font-medium text-primary text-xs">
          90%
        </span>
      </TiltLayer>
      <ul className="mt-6 space-y-4 text-sm">
        {checks.map((check) => (
          <li key={check.name}>
            <span className="flex justify-between">
              {check.name}
              <span className="text-muted-foreground tabular-nums">{check.share}%</span>
            </span>
            <span className="mt-2 block h-1 rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${check.share}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </TiltCard>
  );
}

const demos: DemoMap = {
  "tilt-card": TiltCardDemo,
  "tilt-card-poster": TiltCardPosterDemo,
  "tilt-card-interface": TiltCardInterfaceDemo,
};

export default demos;
