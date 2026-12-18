"use client";

import { ArrowUpRight01Icon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { CircularText } from "@/components/ui/circular-text";

import type { DemoMap } from "./types";

function CircularTextDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-10 @lg:flex-row @lg:items-end @lg:justify-between">
      <div>
        <p className="text-muted-foreground text-sm">Harbor, 2026</p>
        <h3 className="mt-3 max-w-md text-balance font-display font-semibold text-5xl leading-none tracking-tight @lg:text-6xl">
          Forty ferries, one timetable
        </h3>
      </div>
      <a
        href="#circular-text-demo-case"
        className="group w-fit rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <CircularText
          text="Read the case study ·"
          repeat={2}
          size={168}
          duration={24}
          pauseOnHover
          className="font-medium"
        >
          <span className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-out motion-safe:group-hover:scale-110">
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} className="size-8" />
          </span>
        </CircularText>
      </a>
    </div>
  );
}

function CircularTextSealDemo() {
  return (
    <div className="relative mt-6 w-full max-w-sm rounded-2xl border bg-card p-4 shadow-sm">
      <div className="h-56 rounded-xl bg-[radial-gradient(120%_90%_at_20%_10%,oklch(0.8_0.1_75),transparent_60%),linear-gradient(160deg,oklch(0.62_0.12_45),oklch(0.36_0.07_30))]" />
      <div className="flex items-baseline justify-between gap-4 px-2 pt-4 pb-1">
        <div>
          <h3 className="font-medium">Stoneware bowl</h3>
          <p className="text-muted-foreground text-sm">Iron glaze, 18 cm</p>
        </div>
        <p className="font-medium tabular-nums">$64</p>
      </div>
      <CircularText
        text="Thrown by hand · Fired twice ·"
        size={136}
        duration={40}
        reverse
        className="-end-6 -top-8 absolute rounded-full bg-foreground p-2.5 font-semibold text-background shadow-lg @lg:-end-12"
      >
        <span className="block text-center leading-none">
          <span className="block text-[0.625rem]">No.</span>
          <span className="mt-1 block font-display font-semibold text-3xl tracking-tight">27</span>
        </span>
      </CircularText>
    </div>
  );
}

function CircularTextPlayDemo() {
  return (
    <div className="relative grid h-72 w-full max-w-2xl place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(90%_120%_at_80%_0%,oklch(0.6_0.12_250),transparent_65%),linear-gradient(200deg,oklch(0.35_0.06_260),oklch(0.18_0.03_270))] text-white">
      <button
        type="button"
        className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-white/60"
      >
        <CircularText
          text="Watch the film · 2 min 40 ·"
          repeat={2}
          size={180}
          duration={30}
          pauseOnHover
          className="font-medium"
        >
          <span className="grid size-24 place-items-center rounded-full bg-white/15 backdrop-blur-sm">
            <HugeiconsIcon icon={PlayIcon} strokeWidth={2} className="size-8" />
          </span>
        </CircularText>
      </button>
      <p className="absolute start-5 bottom-4 text-sm text-white/80">Behind the new timetable</p>
    </div>
  );
}

const demos: DemoMap = {
  "circular-text": CircularTextDemo,
  "circular-text-seal": CircularTextSealDemo,
  "circular-text-play": CircularTextPlayDemo,
};

export default demos;
