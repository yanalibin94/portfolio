"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { site } from "@/content/site";

const OPEN_EVENT = "open-contact";

export function openContact() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function ContactTrigger({
  children,
  className,
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <button type="button" className={className} onClick={openContact} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

export function MsnContact() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [from, setFrom] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fromRef = useRef<HTMLInputElement>(null);
  const titleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setStatus("idle");
    setError("");
  }, []);

  useEffect(() => {
    const onOpen = () => {
      setStatus("idle");
      setError("");
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => textRef.current?.focus(), 40);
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

  const send = async () => {
    const text = message.trim();
    const email = from.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fromRef.current?.focus();
      setStatus("error");
      setError("Add your email in From.");
      return;
    }
    if (!text) {
      textRef.current?.focus();
      return;
    }
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, from: email }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setError(data.error || "Could not send. Try again.");
        return;
      }
      setMessage("");
      setFrom("");
      setStatus("sent");
    } catch {
      setStatus("error");
      setError("Could not send. Try again.");
    }
  };

  if (!mounted || !open) return null;

  return createPortal(
    <div className="msn-root">
      <button type="button" className="msn-scrim" aria-label="Close contact" onClick={close} />
      <div
        className="msn"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="msn-bar">
          <span className="msn-bar-title" id={titleId}>
            send me a message.
          </span>
          <div className="msn-caps">
            <button type="button" className="msn-cap is-close" aria-label="Close" onClick={close}>
              <span className="msn-cap-x" />
            </button>
          </div>
        </div>

        <div className="msn-body">
          <div className="msn-main">
            <div className="msn-thread">
              <div className="msn-to">
                <span>To:</span> {site.email}
              </div>
              <label className="msn-from">
                <span>From:</span>
                <input
                  ref={fromRef}
                  type="email"
                  autoComplete="email"
                  placeholder="your email"
                  value={from}
                  disabled={status === "sending"}
                  onChange={(event) => {
                    setStatus("idle");
                    setFrom(event.target.value);
                  }}
                  aria-label="Your email"
                />
              </label>
            </div>
            <div className="msn-compose">
              <div className="msn-write">
                <textarea
                  ref={textRef}
                  className="msn-text"
                  value={message}
                  onChange={(event) => {
                    setStatus("idle");
                    setMessage(event.target.value);
                  }}
                  disabled={status === "sending"}
                  onKeyDown={(event) => {
                    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                      event.preventDefault();
                      send();
                    }
                  }}
                  placeholder="Type a message…"
                  aria-label="Message"
                />
                <div className="msn-actions">
                  <button type="button" className="msn-send" onClick={() => void send()} disabled={status === "sending"}>
                    {status === "sending" ? "Sending…" : "Send"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="msn-foot">
          {status === "sent"
            ? "Message sent."
            : status === "sending"
              ? "Sending…"
              : error || " "}
        </div>
      </div>
    </div>,
    document.body,
  );
}
