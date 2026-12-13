"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Props = {
  items: string[];
  /** Базовое направление: 1 — влево, -1 — вправо. */
  dir?: 1 | -1;
  /** Скорость в пикселях за кадр 60 Гц. */
  speed?: number;
  className?: string;
  starClass?: string;
};

/** Четырёхконечная звезда-разделитель. */
function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={`mx-[0.35em] inline-block h-[0.42em] w-[0.42em] align-middle ${className}`}>
      <path d="M10 0c.9 5.6 4.4 9.1 10 10-5.6.9-9.1 4.4-10 10-.9-5.6-4.4-9.1-10-10C5.6 9.1 9.1 5.6 10 0z" fill="currentColor" />
    </svg>
  );
}

/**
 * Бегущая строка с постоянной ровной скоростью, полностью независимой от скролла.
 * Анимируется только transform; вне экрана — пауза. При «уменьшить движение» — статичная.
 */
export function Marquee({ items, dir = 1, speed = 0.8, className = "", starClass = "text-[var(--aegean)]" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !root.current || !track.current) return;
    const t = track.current;
    let x = 0;
    let width = (t.firstElementChild as HTMLElement).offsetWidth;

    const ro = new ResizeObserver(() => {
      width = (t.firstElementChild as HTMLElement).offsetWidth;
    });
    ro.observe(t);

    const tick = (_time: number, dtMs: number) => {
      if (!width) return;
      const step = Math.min(dtMs, 50) / 16.7;
      x -= dir * speed * step;
      if (x <= -width) x += width;
      if (x > 0) x -= width;
      t.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        gsap.ticker.add(tick);
      } else {
        gsap.ticker.remove(tick);
      }
    });
    io.observe(root.current);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
    };
  }, [reduced, dir, speed]);

  const set = (
    <span className="inline-flex shrink-0 items-center pr-[0.1em]">
      {[0, 1].map((r) => (
        <Fragment key={r}>
          {items.map((it, i) => (
            <Fragment key={`${r}-${i}`}>
              <span>{it}</span>
              <Star className={starClass} />
            </Fragment>
          ))}
        </Fragment>
      ))}
    </span>
  );

  return (
    <div ref={root} aria-hidden className={`marquee ${className}`}>
      <div ref={track} className="marquee-track">
        {set}
        {set}
      </div>
    </div>
  );
}
