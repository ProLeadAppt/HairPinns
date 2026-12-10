import { useEffect, useRef } from "react";

/** Slim reading meter under the sticky header. Updates the bar directly so scrolling does not re-render the article. */
export default function ProgressBar() {
  const bar = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = document.querySelector("header");
      const top = header ? Math.max(0, header.getBoundingClientRect().bottom) : 64;
      if (track.current) track.current.style.top = `${top}px`;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const percent = room > 0 ? Math.min(100, Math.max(0, (window.scrollY / room) * 100)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${percent / 100})`;
      track.current?.setAttribute("aria-valuenow", String(Math.round(percent)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={track}
      className="fixed inset-x-0 top-16 z-[60] h-0.5 bg-[hsl(var(--hp-ink)/0.12)]"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <div ref={bar} className="h-full w-full origin-left scale-x-0 bg-[hsl(var(--hp-purple))]" />
    </div>
  );
}
