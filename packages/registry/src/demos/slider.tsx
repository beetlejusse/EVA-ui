"use client";

import * as React from "react";

import { Slider } from "@/components/ui/slider";

import type { DemoMap } from "./types";

function SliderDemo() {
  const [volume, setVolume] = React.useState([60]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between">
        <span id="slider-demo-volume-label" className="font-medium text-sm">
          Volume
        </span>
        <output className="text-muted-foreground text-sm tabular-nums">{volume[0]}%</output>
      </div>
      <Slider
        value={volume}
        onValueChange={setVolume}
        max={100}
        step={1}
        aria-labelledby="slider-demo-volume-label"
      />
    </div>
  );
}

function SliderRangeDemo() {
  const [range, setRange] = React.useState([200, 650]);
  const [low = 0, high = 0] = range;

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between">
        <span id="slider-demo-price-label" className="font-medium text-sm">
          Price range
        </span>
        <output className="text-muted-foreground text-sm tabular-nums">
          ${low} to ${high}
        </output>
      </div>
      <Slider
        value={range}
        onValueChange={setRange}
        min={0}
        max={1000}
        step={50}
        minStepsBetweenThumbs={1}
        aria-labelledby="slider-demo-price-label"
        thumbLabels={["Minimum price", "Maximum price"]}
      />
      <div className="flex justify-between text-muted-foreground text-xs tabular-nums">
        <span>$0</span>
        <span>$1,000</span>
      </div>
    </div>
  );
}

const fontSizes = [12, 14, 16, 18, 20, 22, 24];

function SliderStepsDemo() {
  const [size, setSize] = React.useState([16]);

  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <span id="slider-demo-size-label" className="font-medium text-sm">
            Font size
          </span>
          <output className="text-muted-foreground text-sm tabular-nums">{size[0]}px</output>
        </div>
        <Slider
          value={size}
          onValueChange={setSize}
          min={12}
          max={24}
          step={2}
          aria-labelledby="slider-demo-size-label"
        />
        <div
          aria-hidden="true"
          className="flex justify-between text-muted-foreground text-xs tabular-nums"
        >
          {fontSizes.map((fontSize) => (
            <span key={fontSize} className="w-4 text-center">
              {fontSize}
            </span>
          ))}
        </div>
        <p className="truncate leading-tight" style={{ fontSize: size[0] }}>
          The quick brown fox jumps over the lazy dog.
        </p>
      </div>
      <div className="grid gap-3">
        <span id="slider-demo-disabled-label" className="font-medium text-sm opacity-50">
          Line height (set by your theme)
        </span>
        <Slider
          defaultValue={[1.5]}
          min={1}
          max={2}
          step={0.25}
          disabled
          aria-labelledby="slider-demo-disabled-label"
        />
      </div>
    </div>
  );
}

const bands = [
  { label: "Bass", value: 70 },
  { label: "Mid", value: 45 },
  { label: "Treble", value: 60 },
];

function SliderVerticalDemo() {
  return (
    <div className="flex justify-center gap-8">
      {bands.map((band) => (
        <div key={band.label} className="flex flex-col items-center gap-3">
          <div className="h-44">
            <Slider
              orientation="vertical"
              defaultValue={[band.value]}
              max={100}
              step={5}
              aria-label={band.label}
            />
          </div>
          <span className="text-muted-foreground text-xs">{band.label}</span>
        </div>
      ))}
    </div>
  );
}

const demos: DemoMap = {
  slider: SliderDemo,
  "slider-range": SliderRangeDemo,
  "slider-steps": SliderStepsDemo,
  "slider-vertical": SliderVerticalDemo,
};

export default demos;
