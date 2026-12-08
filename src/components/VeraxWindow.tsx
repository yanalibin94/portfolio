"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { site } from "@/content/site";

type VeraxWindowProps = {
  src?: string;
  windowTitle?: string;
  heading?: string;
  body?: string;
};

type Box = { top: number; left: number; width: number; height: number };

function WinCloseIcon() {
  return (
    <svg viewBox="0 0 12 12" className="uw-win-ic" aria-hidden>
      <path
        d="M2.2 2.2 L9.8 9.8 M9.8 2.2 L2.2 9.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

const canOpenCase = process.env.NODE_ENV !== "production";

export function VeraxWindow({
  src = "/verax",
  windowTitle = site.useCases.windowTitle,
  heading = site.useCases.title,
  body = site.useCases.body,
}: VeraxWindowProps) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [box, setBox] = useState<Box | null>(null);

  const homeRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const busyRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const slotBox = useCallback((): Box => {
    const slot = homeRef.current?.getBoundingClientRect();
    return {
      top: slot?.top ?? 0,
      left: slot?.left ?? 0,
      width: slot?.width ?? 0,
      height: slot?.height ?? 0,
    };
  }, []);

  const fullBox = useCallback((): Box => {
    const inset = window.innerWidth < 640 ? 0 : 16;
    return {
      top: inset,
      left: inset,
      width: window.innerWidth - inset * 2,
      height: window.innerHeight - inset * 2,
    };
  }, []);

  const loadFrame = useCallback(() => {
    const frame = frameRef.current;
    if (!frame || frame.getAttribute("src") || frame.srcdoc) return;
    frame.src = src;
  }, [src]);

  const closeWin = useCallback(
    (fromPop = false) => {
      if (!openRef.current) return;
      busyRef.current = true;
      setLoaded(false);
      setAnimating(true);
      setBox(slotBox());
      window.setTimeout(() => {
        openRef.current = false;
        busyRef.current = false;
        setOpen(false);
        setAnimating(false);
        setBox(slotBox());
        const frame = frameRef.current;
        if (frame) frame.tabIndex = -1;
        try {
          frame?.contentWindow?.scrollTo(0, 0);
        } catch {
          /* ignore */
        }
        winRef.current?.focus({ preventScroll: true });
      }, 560);
      if (!fromPop && location.hash === "#verax") {
        history.replaceState(null, "", `${location.pathname}${location.search}`);
      }
    },
    [slotBox],
  );

  const openWin = useCallback(
    (push = true) => {
      if (!canOpenCase) return;
      if (openRef.current || busyRef.current) return;
      busyRef.current = true;
      openRef.current = true;
      loadFrame();
      const from = slotBox();
      setOpen(true);
      setAnimating(true);
      setBox(from);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setBox(fullBox());
        });
      });
      if (push) history.pushState({ uw: 1 }, "", "#verax");
      window.setTimeout(() => {
        busyRef.current = false;
        setAnimating(false);
        const frame = frameRef.current;
        if (frame?.contentDocument?.readyState === "complete" && (frame.src || frame.srcdoc)) {
          setLoaded(true);
        }
        if (frame) {
          frame.tabIndex = 0;
          try {
            frame.focus();
          } catch {
            /* ignore */
          }
        }
      }, 560);
    },
    [fullBox, loadFrame, slotBox],
  );

  useLayoutEffect(() => {
    if (!mounted) return;
    const syncSlot = () => {
      if (openRef.current || busyRef.current) return;
      const win = winRef.current;
      const home = homeRef.current;
      if (win && home) {
        const contentH = win.offsetHeight;
        if (contentH > 40) home.style.height = `${contentH}px`;
      }
      const next = slotBox();
      setBox((prev) => {
        if (
          prev &&
          Math.abs(prev.top - next.top) < 0.4 &&
          Math.abs(prev.left - next.left) < 0.4 &&
          Math.abs(prev.width - next.width) < 0.4 &&
          Math.abs(prev.height - next.height) < 0.4
        ) {
          return prev;
        }
        return next;
      });
    };
    syncSlot();
    let frame = 0;
    const tick = () => {
      syncSlot();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("scroll", syncSlot, true);
    window.addEventListener("resize", syncSlot);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", syncSlot, true);
      window.removeEventListener("resize", syncSlot);
    };
  }, [mounted, slotBox]);

  useEffect(() => {
    const onFrameLoad = () => {
      if (openRef.current) setLoaded(true);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeWin();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source === frameRef.current?.contentWindow && event.data === "uw-close") closeWin();
    };
    const onPop = () => {
      if (location.hash === "#verax") openWin(false);
      else closeWin(true);
    };
    const onHash = () => {
      if (location.hash === "#verax") openWin(false);
      else closeWin();
    };
    const onResize = () => {
      if (openRef.current && !busyRef.current) setBox(fullBox());
    };

    if (!mounted) return;
    const frame = frameRef.current;
    frame?.addEventListener("load", onFrameLoad);
    document.addEventListener("keydown", onKey);
    window.addEventListener("message", onMessage);
    window.addEventListener("resize", onResize);
    if (canOpenCase) {
      window.addEventListener("popstate", onPop);
      window.addEventListener("hashchange", onHash);
      if (location.hash === "#verax") openWin(false);
    }

    return () => {
      frame?.removeEventListener("load", onFrameLoad);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("message", onMessage);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("resize", onResize);
    };
  }, [mounted, closeWin, fullBox, openWin]);

  useEffect(() => {
    if (open || animating) document.documentElement.classList.add("uw-lock");
    else document.documentElement.classList.remove("uw-lock");
    return () => document.documentElement.classList.remove("uw-lock");
  }, [open, animating]);

  const winClass = [
    "uw",
    canOpenCase ? "" : "is-static",
    open || animating ? "is-open" : "",
    animating ? "is-animating" : "",
    loaded && open ? "is-loaded" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const windowNode = (
    <div
      ref={winRef}
      className={winClass}
      data-uw
      data-src={src}
      role={open || animating ? "dialog" : canOpenCase ? "button" : undefined}
      aria-label={open ? windowTitle : heading}
      tabIndex={canOpenCase && !open ? 0 : -1}
      style={
        box
          ? {
              position: "fixed",
              top: box.top,
              left: box.left,
              width: box.width,
              height: box.height,
            }
          : { visibility: "hidden" }
      }
      onMouseEnter={canOpenCase ? loadFrame : undefined}
      onFocus={canOpenCase ? loadFrame : undefined}
      onClick={() => {
        if (canOpenCase && !openRef.current) openWin();
      }}
      onKeyDown={(event) => {
        if (!canOpenCase || openRef.current) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openWin();
        }
      }}
    >
      <div className="uw-bar">
        <span className="uw-title">{heading}</span>
        <button
          type="button"
          className="uw-close"
          aria-label="Close"
          tabIndex={open || animating ? 0 : -1}
          onClick={(event) => {
            event.stopPropagation();
            closeWin();
          }}
        >
          <WinCloseIcon />
        </button>
      </div>
      <div className="uw-shell">
        <div className="uw-client">
          <div className="uw-card">
            <p>{body}</p>
          </div>
          <iframe ref={frameRef} className="uw-frame" title="Verax case study" tabIndex={-1} />
        </div>
      </div>
    </div>
  );

  return (
    <div ref={homeRef} className="uw-home">
      {mounted ? createPortal(windowNode, document.body) : null}
      {mounted
        ? createPortal(
            <div
              className={open || animating ? "uw-scrim is-on" : "uw-scrim"}
              onClick={() => closeWin()}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
