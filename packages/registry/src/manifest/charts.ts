import { type RegistryEntry, uiItem } from "./define";

/**
 * Charts drawn as plain SVG, with no charting library. Colors come from the
 * `--chart-1` to `--chart-5` tokens of the theme.
 */
export const chartEntries: RegistryEntry[] = [
  {
    category: "charts",
    isNew: true,
    item: uiItem({
      name: "sparkline",
      title: "Sparkline",
      description:
        "A trend the size of a word, as a line, a soft area, or bars. It stays crisp at any size, draws itself once in view, and describes itself to screen readers.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes sparkline-draw": {
          from: { "clip-path": "inset(-8px calc(100% + 8px) -8px -8px)" },
          to: { "clip-path": "inset(-8px -8px -8px -8px)" },
        },
        "@keyframes sparkline-grow": {
          from: { transform: "scaleY(0)" },
        },
        "@keyframes sparkline-fade": {
          from: { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "data",
        type: "number[]",
        required: true,
        description: "The values, oldest first.",
      },
      {
        name: "variant",
        type: '"line" | "area" | "bar"',
        default: '"line"',
        description: "A line, a line over a soft fill, or bars.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--chart-1)"',
        description: "Color of the marks. Any CSS color.",
      },
      {
        name: "strokeWidth",
        type: "number",
        default: "1.5",
        description: "Width of the line in pixels, at any size.",
      },
      {
        name: "curve",
        type: '"smooth" | "linear"',
        default: '"smooth"',
        description: "Rounded or straight between the points. The smooth line never overshoots.",
      },
      {
        name: "showLast",
        type: "boolean",
        default: "false",
        description:
          "Mark the last value: a dot at the end of a line, or the one bar in full color.",
      },
      {
        name: "domain",
        type: "[number, number]",
        description:
          "Lowest and highest value of the scale. Defaults to the range of the data, from zero for bars. Share one domain between sparklines to compare them.",
      },
      {
        name: "label / formatValue",
        type: "string / (value: number) => string",
        description:
          "The text alternative. By default it gives the first, last, lowest, and highest value, written with formatValue.",
      },
    ],
    examples: [
      {
        name: "sparkline-variants",
        title: "Variants",
        description: "Size it with classes. The strokes keep their width however far it stretches.",
        code: `<Sparkline data={revenue} variant="area" strokeWidth={2} showLast className="h-20 w-full" />
<Sparkline data={customers} variant="bar" color="var(--chart-4)" showLast className="h-20 w-full" />
<Sparkline data={latency} color="var(--chart-2)" strokeWidth={2} showLast className="h-20 w-full" />`,
      },
      {
        name: "sparkline-inline",
        title: "In a sentence",
        description: "Sized in em, it follows the text around it.",
        code: `<p>
  Since October we deploy almost three times as often{" "}
  <Sparkline
    data={deploys}
    showLast
    label="Deploys per week, from 11 to 31"
    className="h-[1.2em] w-16"
  />
</p>`,
      },
    ],
  },
  {
    category: "charts",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "area-chart",
      title: "Area Chart",
      description:
        "One or more series over time, overlaid or stacked, drawn as plain SVG. A crosshair reads the values for pointer, touch, and arrow keys, and the legend switches series on and off.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes area-chart-draw": {
          from: { "clip-path": "inset(-8px calc(100% + 8px) -8px -8px)" },
          to: { "clip-path": "inset(-8px -8px -8px -8px)" },
        },
        "@keyframes area-chart-fade": {
          from: { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "data",
        type: "object[]",
        required: true,
        description: "One row per position on the x axis, in order.",
      },
      {
        name: "x",
        type: "string",
        required: true,
        description: "Property of each row that names its position on the x axis.",
      },
      {
        name: "series",
        type: "{ key: string; label: string; color?: string }[]",
        required: true,
        description:
          "What to draw. Colors default to the chart tokens in order, and a series keeps its color when others are hidden. A null value breaks the line.",
      },
      {
        name: "stacked",
        type: "boolean",
        default: "false",
        description: "Add the series up, from the bottom, instead of overlaying them.",
      },
      {
        name: "curve",
        type: '"smooth" | "linear" | "step"',
        default: '"smooth"',
        description:
          "Rounded, straight, or as steps that change halfway between two positions. The smooth curve never overshoots the data.",
      },
      {
        name: "height",
        type: "number",
        default: "260",
        description: "Height in pixels, including the x labels but not the legend.",
      },
      {
        name: "formatValue / formatTick / formatX",
        type: "(value: number) => string / (value: number) => string / (value: string) => string",
        description:
          "Format the values in the tooltip and table, the values on the axis, and the x labels. The axis follows formatValue unless it has its own.",
      },
      {
        name: "legend / grid",
        type: "boolean",
        default: "more than one series / true",
        description:
          "Show the legend, which switches series on and off, and the lines behind the data.",
      },
      {
        name: "yTicks",
        type: "number",
        default: "4",
        description: "About how many steps the value axis has. The steps are always round numbers.",
      },
      {
        name: "label",
        type: "string",
        default: '"<series> by <x>"',
        description: "Name of the chart for assistive tech, and the caption of the hidden table.",
      },
      {
        name: "empty",
        type: "ReactNode",
        default: '"No data to show yet"',
        description: "Shown in place of the chart when there is nothing to draw.",
      },
    ],
    examples: [
      {
        name: "area-chart-stacked",
        title: "Stacked",
        description:
          "Hiding a series in the legend lowers the ones above it. The tooltip lists them from top to bottom and adds the total.",
        code: `<AreaChart
  stacked
  label="Requests per second by region"
  data={requests}
  x="hour"
  series={[
    { key: "europe", label: "Europe" },
    { key: "america", label: "Americas", color: "var(--chart-4)" },
    { key: "asia", label: "Asia Pacific", color: "var(--chart-2)" },
  ]}
/>`,
      },
      {
        name: "area-chart-gaps",
        title: "Gaps and steps",
        description:
          "A null value leaves a gap instead of a line to zero. Use steps for numbers that hold until they change.",
        code: `<AreaChart
  curve="linear"
  height={190}
  data={[
    { day: "Nov 13", latency: 187 },
    { day: "Nov 14", latency: 191 },
    { day: "Nov 15", latency: null },
    { day: "Nov 16", latency: 246 },
  ]}
  x="day"
  series={[{ key: "latency", label: "Median", color: "var(--chart-2)" }]}
  formatValue={(value) => \`\${value} ms\`}
/>

<AreaChart
  curve="step"
  height={190}
  data={seats}
  x="month"
  series={[{ key: "seats", label: "Seats" }]}
/>`,
      },
    ],
  },
  {
    category: "charts",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "bar-chart",
      title: "Bar Chart",
      description:
        "Values by category as columns or rows, side by side or stacked, drawn as plain SVG. Takes the same data, series, and formatters as the area chart, with the same tooltip, legend, and keyboard reading.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes bar-chart-grow": {
          from: { transform: "scaleY(0)" },
        },
        "@keyframes bar-chart-extend": {
          from: { transform: "scaleX(0)" },
        },
        "@keyframes bar-chart-fade": {
          from: { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "data",
        type: "object[]",
        required: true,
        description: "One row per category, in order.",
      },
      {
        name: "x",
        type: "string",
        required: true,
        description: "Property of each row that names its category.",
      },
      {
        name: "series",
        type: "{ key: string; label: string; color?: string }[]",
        required: true,
        description:
          "What to draw. Colors default to the chart tokens in order, and a series keeps its color when others are hidden.",
      },
      {
        name: "layout",
        type: '"vertical" | "horizontal"',
        default: '"vertical"',
        description: "Columns that grow up, or rows that grow to the right, for long names.",
      },
      {
        name: "stacked",
        type: "boolean",
        default: "false",
        description:
          "Put the series on top of each other. Negative values stack below zero on their own.",
      },
      {
        name: "showValues",
        type: "boolean",
        default: "false",
        description:
          "Write the value at the end of each bar, or the total at the end of each stack. Over columns that are too narrow, the numbers are shortened or left out.",
      },
      {
        name: "height",
        type: "number",
        default: "260, or 36 per row",
        description: "Height in pixels, including the labels below but not the legend.",
      },
      {
        name: "formatValue / formatTick / formatX",
        type: "(value: number) => string / (value: number) => string / (value: string) => string",
        description:
          "Format the values in the tooltip, at the bars, and in the table; the values on the axis; and the category names.",
      },
      {
        name: "legend / grid",
        type: "boolean",
        default: "more than one series / true",
        description:
          "Show the legend, which switches series on and off, and the value axis with its lines. Turn the axis off when the values are written at the bars.",
      },
      {
        name: "yTicks",
        type: "number",
        default: "4",
        description: "About how many steps the value axis has, in either layout.",
      },
      {
        name: "label / empty",
        type: "string / ReactNode",
        default: '"<series> by <x>" / "No data to show yet"',
        description:
          "Name of the chart for assistive tech and caption of the hidden table, and what to show without data.",
      },
    ],
    examples: [
      {
        name: "bar-chart-stacked",
        title: "Stacked with totals",
        description: "Only the end of a stack is rounded. showValues writes the total above it.",
        code: `<BarChart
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
/>`,
      },
      {
        name: "bar-chart-horizontal",
        title: "Rows",
        description:
          "Best for rankings and long names. The height follows the number of rows, and with the values written out the axis can go.",
        code: `<BarChart
  layout="horizontal"
  showValues
  grid={false}
  label="Revenue by channel in November"
  data={channels}
  x="channel"
  series={[{ key: "revenue", label: "Revenue" }]}
  formatValue={euros.format}
/>`,
      },
    ],
  },
];
