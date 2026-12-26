import { useCallback, useEffect, useId, useRef, useState } from "react";

type BeforeAfterSliderProps = {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeWidth: number;
  beforeHeight: number;
  afterWidth: number;
  afterHeight: number;
};

const BeforeAfterSlider = ({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeWidth,
  beforeHeight,
  afterWidth,
  afterHeight,
}: BeforeAfterSliderProps) => {
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const labelId = useId();

  const updatePosition = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setPosition(Math.round(pct));
  }, []);

  useEffect(() => {
    const onMove = (event: MouseEvent | TouchEvent) => {
      if (!draggingRef.current) return;
      const clientX = "touches" in event ? event.touches[0]?.clientX ?? 0 : event.clientX;
      updatePosition(clientX);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };
  }, [updatePosition]);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/5] overflow-hidden bg-[hsl(var(--hp-lavender))] sm:aspect-[5/4]"
      onMouseDown={(event) => {
        draggingRef.current = true;
        updatePosition(event.clientX);
      }}
      onTouchStart={(event) => {
        draggingRef.current = true;
        updatePosition(event.touches[0]?.clientX ?? 0);
      }}
    >
      <img
        src={afterSrc}
        alt={afterAlt}
        className="absolute inset-0 h-full w-full object-cover"
        loading="eager"
        decoding="async"
        width={afterWidth}
        height={afterHeight}
      />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
        <img
          src={beforeSrc}
          alt={beforeAlt}
          className="h-full max-w-none object-cover"
          style={{ width: containerRef.current?.clientWidth || "100%" }}
          loading="eager"
          decoding="async"
          width={beforeWidth}
          height={beforeHeight}
        />
      </div>
      <div
        className="absolute inset-y-0 z-10 w-0.5 bg-white"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      />
      <button
        type="button"
        role="slider"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={position}
        aria-valuetext={`${position} percent before`}
        className="absolute top-1/2 z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#1f1629] ring-1 ring-[#1f1629]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]"
        style={{ left: `${position}%` }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            setPosition((value) => Math.max(0, value - 4));
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            setPosition((value) => Math.min(100, value + 4));
          }
          if (event.key === "Home") {
            event.preventDefault();
            setPosition(0);
          }
          if (event.key === "End") {
            event.preventDefault();
            setPosition(100);
          }
        }}
      >
        <span className="sr-only" id={labelId}>
          Compare Straight Up before and after
        </span>
        <span aria-hidden="true" className="text-lg leading-none">
          ↔
        </span>
      </button>
      <span className="absolute left-3 top-3 bg-white/95 px-3 py-1 text-xs font-semibold text-[#1f1629]">
        Before
      </span>
      <span className="absolute right-3 top-3 bg-white/95 px-3 py-1 text-xs font-semibold text-[#1f1629]">
        After
      </span>
    </div>
  );
};

export default BeforeAfterSlider;
