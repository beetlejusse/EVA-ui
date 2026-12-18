/**
 * A row of vertical brand-tinted bars that gently pulse — the signature
 * backdrop behind the hero and CTA panels. Pure CSS animation (one shared
 * keyframe, per-bar delay/scale via custom properties), so it costs nothing on
 * the main thread no matter how many bars. Each bar also rests at its own
 * scale, so the silhouette is the same when the animation is not running
 * (reduced motion).
 */
export function GradientBars({ bars = 24, className }: { bars?: number; className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className ?? ""}`} aria-hidden="true">
      <div className="flex h-full w-full">
        {Array.from({ length: bars }).map((_, index) => {
          const position = index / (bars - 1);
          const distance = Math.abs(position - 0.5);
          const scale = 0.3 + 0.7 * (distance * 2) ** 1.2;
          return (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: static, index-keyed decorative bars
              key={index}
              className="h-full flex-1 origin-bottom animate-[bar-pulse_3s_ease-in-out_infinite]"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in oklch, var(--primary) 90%, transparent), transparent 82%)",
                ["--bar-scale" as string]: scale.toFixed(3),
                transform: "scaleY(var(--bar-scale))",
                animationDelay: `${index * 0.12}s`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
