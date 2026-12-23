import { Fragment } from "react";
import { CheckCircle2, Layers, Zap } from "lucide-react";
import type { GuideCalloutGroup, GuideInGameCallout } from "@/lib/content";
import { CopyCalloutCard } from "@/components/CopyCalloutCard";

interface GuideQuickSummaryProps {
  tldr?: string[];
  callouts?: GuideCalloutGroup[];
  inGameCallout?: GuideInGameCallout;
}

const CALLOUT_ACCENTS = [
  { dot: "bg-blue", border: "border-t-blue", badge: "text-blue" },
  { dot: "bg-good", border: "border-t-good", badge: "text-good" },
  { dot: "bg-gold", border: "border-t-gold", badge: "text-gold" },
  { dot: "bg-purple", border: "border-t-purple", badge: "text-purple" },
] as const;

function renderHighlightedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={index}
          className="rounded bg-purple/15 px-1 py-0.5 font-semibold text-ink"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function GuideQuickSummary({
  tldr,
  callouts,
  inGameCallout,
}: GuideQuickSummaryProps) {
  const hasTldr = Boolean(tldr && tldr.length > 0);
  const hasCallouts = Boolean(callouts && callouts.length > 0);
  const hasInGameCallout = Boolean(inGameCallout?.text?.trim());

  if (!hasTldr && !hasCallouts && !hasInGameCallout) {
    return null;
  }

  const gridColsClass =
    callouts && callouts.length === 1
      ? "grid-cols-1"
      : callouts && callouts.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

  return (
    <div className="space-y-5">
      {hasTldr && tldr && (
        <section
          aria-labelledby="guide-tldr-heading"
          className="wooty-card border-purple/45 p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-outline bg-purple text-[#140e1c]">
              <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-purple">
                TL;DR
              </p>
              <h2
                id="guide-tldr-heading"
                className="font-display text-xl font-bold leading-tight text-ink"
              >
                Quick Summary
              </h2>
            </div>
          </div>

          <ul className="mt-4 space-y-2.5">
            {tldr.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span>{renderHighlightedText(item)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasCallouts && callouts && (
        <section aria-labelledby="guide-callouts-heading" className="space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-blue" aria-hidden="true" />
            <h2
              id="guide-callouts-heading"
              className="font-display text-lg font-bold text-ink"
            >
              Role &amp; Group Callouts
            </h2>
          </div>

          <div className={`grid gap-4 ${gridColsClass}`}>
            {callouts.map((group, idx) => {
              const accent = CALLOUT_ACCENTS[idx % CALLOUT_ACCENTS.length];
              return (
                <div
                  key={group.label}
                  className={`wooty-card border-t-[3px] ${accent.border} p-4 sm:p-5`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${accent.dot}`}
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-base font-bold text-ink">
                      {group.label}
                    </h3>
                  </div>

                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                    {group.items.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <span
                          className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${accent.dot}`}
                          aria-hidden="true"
                        />
                        <span className="text-ink/95">
                          {renderHighlightedText(bullet)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {hasInGameCallout && inGameCallout && (
        <CopyCalloutCard
          label={inGameCallout.label}
          text={inGameCallout.text}
        />
      )}
    </div>
  );
}
