"use client";

import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type UseCarouselParameters = Parameters<typeof useEmblaCarousel>;
type CarouselOrientation = "horizontal" | "vertical";

/** The Embla API object, or `undefined` until the carousel has mounted. */
export type CarouselApi = UseEmblaCarouselType[1];
export type CarouselOptions = UseCarouselParameters[0];
export type CarouselPlugin = UseCarouselParameters[1];

export interface CarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Embla options, e.g. `{ loop: true, align: "start", direction: "rtl" }`. */
  opts?: CarouselOptions;
  /** Embla plugins, e.g. autoplay or auto-height. */
  plugins?: CarouselPlugin;
  /** Scroll axis. A vertical carousel needs a fixed height on `CarouselContent`. */
  orientation?: CarouselOrientation;
  /** Receives the Embla API once the carousel is ready, to drive it from outside. */
  setApi?: (api: CarouselApi) => void;
}

interface CarouselContextValue {
  /** Ref callback for the scroll viewport; `CarouselContent` attaches it. */
  carouselRef: UseEmblaCarouselType[0];
  /** The Embla API, or `undefined` until the carousel has mounted. */
  api: CarouselApi;
  orientation: CarouselOrientation;
  direction: "ltr" | "rtl";
  canScrollPrev: boolean;
  canScrollNext: boolean;
  /** Index of the snap point the carousel is resting on. */
  selectedIndex: number;
  /** One entry per snap point: the positions `scrollTo` accepts. */
  scrollSnaps: number[];
  /** The slide elements, in order. */
  slides: HTMLElement[];
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

/**
 * Read the state of the surrounding `Carousel` (selected index, snap points,
 * whether it can scroll) and its scroll functions, to build custom controls.
 */
function useCarousel() {
  const context = React.useContext(CarouselContext);
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }
  return context;
}

/** Whether the user asked the system to minimize motion. Slides then jump instead of gliding. */
function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Arrow keys belong to the control when the user is typing or picking a value. */
function isTextEntry(target: EventTarget) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

/**
 * A swipeable strip of slides with previous/next buttons and optional dots,
 * built on Embla Carousel.
 *
 * Follows the WAI-ARIA carousel pattern: the root is a `region` described as
 * a "carousel" (give it an `aria-label`), and each `CarouselItem` is a group
 * described as a "slide" and labelled "N of M". While focus is inside, the
 * arrow keys move between slides: Left/Right when horizontal, Up/Down when
 * vertical, mirrored in RTL. Tabbing to a control in an off-screen slide
 * scrolls that slide into view. Scrolling triggered by the controls skips the
 * glide animation when the user prefers reduced motion.
 *
 * For right-to-left layouts set `dir="rtl"` on the carousel (or pass
 * `opts={{ direction: "rtl" }}`); the two are kept in sync.
 */
const Carousel = React.forwardRef<HTMLDivElement, CarouselProps>(
  (
    {
      orientation: orientationProp,
      opts,
      plugins,
      setApi,
      dir,
      className,
      children,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const orientation = orientationProp ?? (opts?.axis === "y" ? "vertical" : "horizontal");
    const direction = opts?.direction ?? (dir === "rtl" ? "rtl" : "ltr");

    const [carouselRef, api] = useEmblaCarousel(
      { ...opts, axis: orientation === "horizontal" ? "x" : "y", direction },
      plugins
    );
    const [canScrollPrev, setCanScrollPrev] = React.useState(false);
    const [canScrollNext, setCanScrollNext] = React.useState(false);
    const [selectedIndex, setSelectedIndex] = React.useState(0);
    const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([]);
    const [slides, setSlides] = React.useState<HTMLElement[]>([]);

    React.useEffect(() => {
      if (!api) return;

      const onSelect = () => {
        setSelectedIndex(api.selectedScrollSnap());
        setCanScrollPrev(api.canScrollPrev());
        setCanScrollNext(api.canScrollNext());
      };
      const onInit = () => {
        setScrollSnaps(api.scrollSnapList());
        setSlides(api.slideNodes());
        onSelect();
      };

      onInit();
      api.on("reInit", onInit);
      api.on("select", onSelect);
      return () => {
        api.off("reInit", onInit);
        api.off("select", onSelect);
      };
    }, [api]);

    React.useEffect(() => {
      if (api && setApi) setApi(api);
    }, [api, setApi]);

    const scrollPrev = React.useCallback(() => {
      api?.scrollPrev(prefersReducedMotion());
    }, [api]);

    const scrollNext = React.useCallback(() => {
      api?.scrollNext(prefersReducedMotion());
    }, [api]);

    const scrollTo = React.useCallback(
      (index: number) => {
        api?.scrollTo(index, prefersReducedMotion());
      },
      [api]
    );

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTextEntry(event.target)) return;

      const horizontal = orientation === "horizontal";
      const backward = horizontal ? (direction === "rtl" ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
      const forward = horizontal ? (direction === "rtl" ? "ArrowLeft" : "ArrowRight") : "ArrowDown";

      if (event.key === backward) {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === forward) {
        event.preventDefault();
        scrollNext();
      }
    };

    const context = React.useMemo<CarouselContextValue>(
      () => ({
        carouselRef,
        api,
        orientation,
        direction,
        canScrollPrev,
        canScrollNext,
        selectedIndex,
        scrollSnaps,
        slides,
        scrollPrev,
        scrollNext,
        scrollTo,
      }),
      [
        carouselRef,
        api,
        orientation,
        direction,
        canScrollPrev,
        canScrollNext,
        selectedIndex,
        scrollSnaps,
        slides,
        scrollPrev,
        scrollNext,
        scrollTo,
      ]
    );

    return (
      <CarouselContext.Provider value={context}>
        <div
          ref={ref}
          role="region"
          aria-roledescription="carousel"
          dir={opts?.direction ?? dir}
          data-slot="carousel"
          data-orientation={orientation}
          className={cn("relative", className)}
          onKeyDown={handleKeyDown}
          {...props}
        >
          {children}
        </div>
      </CarouselContext.Provider>
    );
  }
);
Carousel.displayName = "Carousel";

/**
 * The track that holds the slides, inside the clipping viewport. `className`
 * and the ref go to the track; for a vertical carousel that is where the
 * fixed height belongs.
 */
const CarouselContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { carouselRef, orientation } = useCarousel();
    return (
      <div ref={carouselRef} data-slot="carousel-viewport" className="overflow-hidden">
        <div
          ref={ref}
          data-slot="carousel-content"
          className={cn(
            "flex touch-pinch-zoom",
            orientation === "horizontal" ? "-ms-4 touch-pan-y" : "-mt-4 touch-pan-x flex-col",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
CarouselContent.displayName = "CarouselContent";

/**
 * One slide. Full width by default; set a `basis-*` class to show several
 * slides at once. Labelled "N of M" automatically; pass an `aria-label` to
 * name it after its content instead.
 */
const CarouselItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { orientation, slides } = useCarousel();
    const [node, setNode] = React.useState<HTMLDivElement | null>(null);

    const setRefs = React.useCallback(
      (element: HTMLDivElement | null) => {
        setNode(element);
        if (typeof ref === "function") ref(element);
        else if (ref) ref.current = element;
      },
      [ref]
    );

    const index = node ? slides.indexOf(node) : -1;

    return (
      <div
        ref={setRefs}
        role="group"
        aria-roledescription="slide"
        aria-label={index === -1 ? undefined : `${index + 1} of ${slides.length}`}
        data-slot="carousel-item"
        className={cn(
          "min-h-0 min-w-0 shrink-0 grow-0 basis-full",
          orientation === "horizontal" ? "ps-4" : "pt-4",
          className
        )}
        {...props}
      />
    );
  }
);
CarouselItem.displayName = "CarouselItem";

export type CarouselPreviousProps = React.ComponentPropsWithoutRef<typeof Button>;

/**
 * Scrolls to the previous slide. At the first slide (when not looping) it is
 * marked `aria-disabled` rather than `disabled`, so it keeps focus and the
 * arrow keys keep working for someone who reached the end with the keyboard.
 */
const CarouselPrevious = React.forwardRef<HTMLButtonElement, CarouselPreviousProps>(
  ({ className, variant = "outline", size = "icon", onClick, children, ...props }, ref) => {
    const { orientation, scrollPrev, canScrollPrev } = useCarousel();
    const horizontal = orientation === "horizontal";
    return (
      <Button
        ref={ref}
        data-slot="carousel-previous"
        variant={variant}
        size={size}
        aria-disabled={canScrollPrev ? undefined : true}
        className={cn(
          "absolute size-8 rounded-full aria-disabled:pointer-events-none aria-disabled:opacity-50",
          horizontal ? "-start-12 -translate-y-1/2 top-1/2" : "-top-12 -translate-x-1/2 left-1/2",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && canScrollPrev) scrollPrev();
        }}
        {...props}
      >
        {children ?? (
          <>
            <HugeiconsIcon
              icon={horizontal ? ArrowLeft01Icon : ArrowUp01Icon}
              strokeWidth={2}
              aria-hidden="true"
              className={horizontal ? "rtl:rotate-180" : undefined}
            />
            <span className="sr-only">Previous slide</span>
          </>
        )}
      </Button>
    );
  }
);
CarouselPrevious.displayName = "CarouselPrevious";

export type CarouselNextProps = React.ComponentPropsWithoutRef<typeof Button>;

/**
 * Scrolls to the next slide. At the last slide (when not looping) it is
 * marked `aria-disabled` rather than `disabled`, so it keeps focus.
 */
const CarouselNext = React.forwardRef<HTMLButtonElement, CarouselNextProps>(
  ({ className, variant = "outline", size = "icon", onClick, children, ...props }, ref) => {
    const { orientation, scrollNext, canScrollNext } = useCarousel();
    const horizontal = orientation === "horizontal";
    return (
      <Button
        ref={ref}
        data-slot="carousel-next"
        variant={variant}
        size={size}
        aria-disabled={canScrollNext ? undefined : true}
        className={cn(
          "absolute size-8 rounded-full aria-disabled:pointer-events-none aria-disabled:opacity-50",
          horizontal ? "-end-12 -translate-y-1/2 top-1/2" : "-bottom-12 -translate-x-1/2 left-1/2",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && canScrollNext) scrollNext();
        }}
        {...props}
      >
        {children ?? (
          <>
            <HugeiconsIcon
              icon={horizontal ? ArrowRight01Icon : ArrowDown01Icon}
              strokeWidth={2}
              aria-hidden="true"
              className={horizontal ? "rtl:rotate-180" : undefined}
            />
            <span className="sr-only">Next slide</span>
          </>
        )}
      </Button>
    );
  }
);
CarouselNext.displayName = "CarouselNext";

/**
 * One button per snap point, to jump straight to a slide. Each is labelled
 * "Go to slide N" and the current one carries `aria-current`. The buttons are
 * 24px targets around a smaller dot. Renders nothing until there are at least
 * two snap points.
 */
const CarouselDots = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { scrollSnaps, selectedIndex, scrollTo } = useCarousel();
    const slideNumbers = scrollSnaps.map((_, index) => index + 1);
    return (
      <div
        ref={ref}
        role="group"
        aria-label="Choose a slide"
        data-slot="carousel-dots"
        className={cn("flex min-h-6 flex-wrap items-center justify-center", className)}
        {...props}
      >
        {slideNumbers.length > 1
          ? slideNumbers.map((slide) => {
              const selected = slide - 1 === selectedIndex;
              return (
                <button
                  key={slide}
                  type="button"
                  data-slot="carousel-dot"
                  aria-label={`Go to slide ${slide}`}
                  aria-current={selected ? "true" : undefined}
                  className="group/dot flex size-6 items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  onClick={() => scrollTo(slide - 1)}
                >
                  <span
                    className={cn(
                      "h-2 rounded-full transition-[width,background-color] motion-reduce:transition-none",
                      selected
                        ? "w-4 bg-primary"
                        : "w-2 bg-muted-foreground/40 group-hover/dot:bg-muted-foreground/70"
                    )}
                  />
                </button>
              );
            })
          : null}
      </div>
    );
  }
);
CarouselDots.displayName = "CarouselDots";

export {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
};
