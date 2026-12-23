"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageSquareText } from "lucide-react";

interface CopyCalloutCardProps {
  label?: string;
  text: string;
}

function fallbackCopyText(text: string): boolean {
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CopyCalloutCard({ label, text }: CopyCalloutCardProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current) clearTimeout(timerRef.current);

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      copied = fallbackCopyText(text);
    }

    if (copied) {
      setStatus("copied");
    } else {
      setStatus("fallback");
      if (preRef.current && window.getSelection) {
        const range = document.createRange();
        range.selectNodeContents(preRef.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }

    timerRef.current = setTimeout(() => {
      setStatus("idle");
    }, 2400);
  }

  const heading = label?.trim() || "Copyable In-Game Callout";

  return (
    <section
      aria-labelledby="guide-copy-callout-heading"
      className="wooty-card border-gold/35 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-outline bg-gold text-[#1c1338]">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="guide-copy-callout-heading"
              className="font-display text-lg font-bold leading-tight text-ink"
            >
              {heading}
            </h2>
            <p className="text-xs text-muted">
              One-click paste for party chat, raid warning, or Discord
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="wooty-btn-gold shrink-0 px-4 py-2 text-sm"
        >
          {status === "copied" ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy callout</span>
            </>
          )}
        </button>
      </div>

      <pre
        ref={preRef}
        className="mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg/75 p-3.5 font-mono text-xs leading-relaxed text-ink select-all sm:text-sm"
      >
        {text}
      </pre>

      <span className="sr-only" role="status" aria-live="polite">
        {status === "copied"
          ? "Callout copied to clipboard."
          : status === "fallback"
            ? "Callout selected. Press Command or Control C to copy."
            : ""}
      </span>
    </section>
  );
}
