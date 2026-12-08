"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { site } from "@/content/site";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function SliderPhoto({
  src,
  mobileSrc,
  alt,
  className,
}: {
  src: string;
  mobileSrc: string;
  alt: string;
  className?: string;
}) {
  return (
    <picture className={className}>
      <source media="(max-width: 767px)" srcSet={mobileSrc} />
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="pointer-events-none size-full border-0 object-cover outline-none"
      />
    </picture>
  );
}

export function BeforeAfterSlider() {
  const box = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ w: 960, h: 377 });
  const [size, setSize] = useState(sizeRef.current);
  const [p, setP] = useState(0.5);
  const [bend, setBend] = useState(0);
  const cur = useRef(0.5);
  const target = useRef<number | null>(null);
  const ends = useRef({ x: 0.5, v: 0 });
  const raf = useRef(0);
  const drag = useRef<{
    v: number;
    t: number;
    last: number;
    startX: number;
    startP: number;
    touch: boolean;
  } | null>(null);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      const next = { w: r.width, h: r.height };
      sizeRef.current = next;
      setSize(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* One loop for the glide toward a target and the jelly ends
     catching up with the knob. Stops itself once everything is still. */
  const loop = () => {
    if (raf.current) return;
    let prev = performance.now();
    const step = (t: number) => {
      const dt = Math.min(0.033, (t - prev) / 1000);
      prev = t;
      if (target.current !== null) {
        cur.current += (target.current - cur.current) * (1 - Math.pow(0.0004, dt));
        if (Math.abs(target.current - cur.current) < 0.0005) {
          cur.current = target.current;
          target.current = null;
        }
      }
      const e = ends.current;
      e.v += ((cur.current - e.x) * 620 - e.v * 44) * dt;
      e.x += e.v * dt;
      const w = sizeRef.current.w;
      const maxBend = Math.min(36, w * 0.035);
      setP(cur.current);
      setBend(clamp((cur.current - e.x) * w * 0.5, -maxBend, maxBend));
      const still =
        target.current === null &&
        Math.abs(cur.current - e.x) < 0.0006 &&
        Math.abs(e.v) < 0.002;
      if (still) {
        e.x = cur.current;
        e.v = 0;
        setBend(0);
        raf.current = 0;
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const glide = (to: number) => {
    target.current = to;
    loop();
  };

  /* Knob is drawn this frame; only the ends are left to the loop. */
  const place = (v: number) => {
    target.current = null;
    cur.current = v;
    setP(v);
    loop();
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const at = (cx: number) => {
    const r = box.current!.getBoundingClientRect();
    return clamp((cx - r.left) / r.width, 0, 1);
  };

  const { w, h } = size;
  const x = p * w;
  const top = x - bend;
  const curve = `M ${top.toFixed(2)} 0 Q ${(x + bend).toFixed(2)} ${h / 2} ${top.toFixed(2)} ${h}`;
  const cut = `path("M 0 0 L ${top.toFixed(2)} 0 Q ${(x + bend).toFixed(2)} ${h / 2} ${top.toFixed(2)} ${h} L 0 ${h} Z")`;

  const start = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* scripted pointer */
    }
    const v = at(event.clientX);
    const touch = event.pointerType === "touch";
    drag.current = {
      v: 0,
      t: performance.now(),
      last: v,
      startX: event.clientX,
      startP: cur.current,
      touch,
    };
    setHeld(true);
    /* Mouse: glide to the click. Touch: stay put until the finger moves,
       so a tap does not jump the line. */
    if (!touch) glide(v);
  };

  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    event.stopPropagation();
    const v = d.touch
      ? clamp(d.startP + (event.clientX - d.startX) / sizeRef.current.w, 0, 1)
      : at(event.clientX);
    const now = performance.now();
    d.v = (v - d.last) / Math.max(1, now - d.t);
    d.t = now;
    d.last = v;
    place(v);
  };

  const end = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setHeld(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* never captured */
    }
    if (d && Math.abs(d.v) > 0.0025) glide(d.v > 0 ? 1 : 0);
  };

  return (
    <div
      ref={box}
      className="compare relative z-[1] w-full cursor-ew-resize touch-none overflow-hidden bg-white outline-none select-none [-webkit-tap-highlight-color:transparent] aspect-[1024/626] md:aspect-[1024/402]"
      data-held={held || undefined}
      role="slider"
      aria-label="Compare childhood and today"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p * 100)}
      tabIndex={0}
      style={{ "--p": p } as CSSProperties}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={() => {
        drag.current = null;
        setHeld(false);
      }}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          glide(clamp((target.current ?? cur.current) - 0.1, 0, 1));
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          glide(clamp((target.current ?? cur.current) + 0.1, 0, 1));
        }
      }}
    >
      <SliderPhoto
        src={site.slider.base.src}
        mobileSrc={site.slider.base.mobileSrc}
        alt={site.slider.base.alt}
        className="compare-photo compare-back"
      />
      <div className="compare-cut" style={{ clipPath: cut, WebkitClipPath: cut } as CSSProperties}>
        <SliderPhoto
          src={site.slider.top.src}
          mobileSrc={site.slider.top.mobileSrc}
          alt={site.slider.top.alt}
          className="compare-photo compare-front"
        />
      </div>
      <svg
        className="compare-line"
        viewBox={`0 0 ${Math.max(w, 1)} ${Math.max(h, 1)}`}
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d={curve} />
      </svg>
      <div
        className="pointer-events-none absolute top-1/2 z-[4] flex -translate-x-1/2 -translate-y-1/2 items-center gap-1"
        style={{ left: x }}
        aria-hidden
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 drop-shadow-[0_0_2px_rgba(0,0,0,0.35)]"
        >
          <polyline points="15 6 9 12 15 18" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 drop-shadow-[0_0_2px_rgba(0,0,0,0.35)]"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </div>
    </div>
  );
}
