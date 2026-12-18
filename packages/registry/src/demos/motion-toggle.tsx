"use client";

import * as React from "react";

import { AuroraBackground } from "@/components/ui/aurora-background";
import { Marquee } from "@/components/ui/marquee";
import { MotionToggle } from "@/components/ui/motion-toggle";
import type { DemoMap } from "./types";

function MotionToggleDemo() {
  const [paused, setPaused] = React.useState(false);

  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col justify-end overflow-hidden rounded-2xl border bg-background p-6 @lg:p-8">
      <AuroraBackground paused={paused} />
      <p className="max-w-sm text-balance font-display font-semibold text-2xl tracking-tight @lg:text-3xl">
        Motion is welcome when people can turn it off
      </p>
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="background"
        className="absolute end-4 bottom-4"
      />
    </div>
  );
}

const cities = ["Lisbon", "Osaka", "Nairobi", "Oslo", "Montevideo", "Tallinn"];

function MotionToggleMarqueeDemo() {
  const [paused, setPaused] = React.useState(false);

  return (
    <div className="flex w-full max-w-2xl items-center gap-4">
      <Marquee paused={paused} duration={24} className="min-w-0 flex-1">
        {cities.map((city) => (
          <span key={city} className="font-medium text-lg">
            {city}
          </span>
        ))}
      </Marquee>
      <MotionToggle paused={paused} onPausedChange={setPaused} label="city names" />
    </div>
  );
}

const demos: DemoMap = {
  "motion-toggle": MotionToggleDemo,
  "motion-toggle-marquee": MotionToggleMarqueeDemo,
};

export default demos;
