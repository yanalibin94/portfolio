"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { openContact } from "@/components/MsnContact";

type WorkStickerProps = {
  src: string;
  alt: string;
  name: string;
  product: string;
  years: string;
  work: string;
  acquired: string;
};

export function WorkSticker({
  src,
  alt,
  name,
  product,
  years,
  work,
  acquired,
}: WorkStickerProps) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 40);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <div className="wk-sticker">
        <button
          type="button"
          className="wk-sticker-hit"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`View ${name} details`}
          onClick={() => setOpen(true)}
        >
          <img
            src={src}
            alt={alt}
            draggable={false}
            className="h-auto w-full select-none"
          />
        </button>
      </div>

      {mounted && open
        ? createPortal(
            <div className="msn-root">
              <button
                type="button"
                className="msn-scrim"
                aria-label={`Close ${name} details`}
                onClick={close}
              />
              <div
                className="msn wk-msn"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
              >
                <div className="msn-bar">
                  <span className="msn-bar-title" id={titleId}>
                    {name} — {acquired}
                  </span>
                  <div className="msn-caps">
                    <button
                      ref={closeRef}
                      type="button"
                      className="msn-cap is-close"
                      aria-label="Close"
                      onClick={close}
                    >
                      <span className="msn-cap-x" />
                    </button>
                  </div>
                </div>

                <div className="msn-body">
                  <div className="msn-main">
                    <div className="msn-thread wk-msn-card">
                      <div className="msn-to">
                        <span>Company:</span> {name}
                      </div>
                      <div className="msn-to">
                        <span>Product:</span> {product}
                      </div>
                      <div className="msn-to">
                        <span>Role:</span> {years}
                      </div>
                      <div className="msn-to">
                        <span>Outcome:</span> {acquired}
                      </div>
                      <p className="wk-msn-work">{work}</p>
                    </div>
                  </div>
                </div>

                <div className="msn-foot">
                  <button
                    type="button"
                    className="wk-msn-foot-btn"
                    onClick={() => {
                      close();
                      openContact();
                    }}
                  >
                    Connect for more info
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
