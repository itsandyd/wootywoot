"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { CheckCircle2, Send } from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { GameConfig } from "@/site.config";
import { useConvexEnabled } from "@/components/Providers";
import { getConvexErrorMessage } from "@/lib/convex-error";

interface CommunitySubmitFormProps {
  games: readonly GameConfig[];
  defaultGame: string;
}

function CommunitySubmitFormInner({
  games,
  defaultGame,
}: CommunitySubmitFormProps) {
  const { isSignedIn } = useAuth();
  const submitItem = useMutation(api.community.submitItem);

  const [kind, setKind] = useState<"addon" | "resource" | "guide-idea">("addon");
  const [title, setTitle] = useState("");
  const [game, setGame] = useState(defaultGame);
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isSignedIn) {
    return (
      <div className="rounded-xl border border-line bg-surface-2 p-5">
        <p className="text-sm font-semibold text-ink">
          Sign in to submit an add-on, resource link, or guide idea
        </p>
        <p className="mt-1 text-xs text-muted">
          Submissions go straight into the Wooty review queue and show up on
          your Account page with live status updates.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link href="/sign-up" className="wooty-btn-gold px-4 py-2 text-xs">
            Create free account
          </Link>
          <Link href="/sign-in" className="wooty-btn-surface px-4 py-2 text-xs">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSubmitted(false);
    try {
      await submitItem({
        kind,
        title,
        game,
        url: url.trim() || undefined,
        description,
      });
      setTitle("");
      setUrl("");
      setDescription("");
      setSubmitted(true);
    } catch (err) {
      setError(getConvexErrorMessage(err, "Could not submit item."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs font-semibold text-ink">
          <span>Submission type</span>
          <select
            value={kind}
            onChange={(e) =>
              setKind(e.target.value as "addon" | "resource" | "guide-idea")
            }
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink focus:border-purple focus:outline-none"
          >
            <option value="addon">Community add-on / mod</option>
            <option value="resource">Useful resource / web tool</option>
            <option value="guide-idea">Guide or video idea</option>
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-ink">
          <span>Game</span>
          <select
            value={game}
            onChange={(e) => setGame(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink focus:border-purple focus:outline-none"
          >
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
            <option value="all">Any / multi-game</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs font-semibold text-ink">
          <span>Name / Title</span>
          <input
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Wooty Lockpicking or Interactive Map"
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-purple focus:outline-none"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-ink">
          <span>Link (CurseForge, GitHub, or URL — optional)</span>
          <input
            type="url"
            maxLength={500}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-purple focus:outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-xs font-semibold text-ink">
        <span>What does it do?</span>
        <textarea
          required
          rows={3}
          maxLength={1500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short summary, credit line, and any notes for Andrew..."
          className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink placeholder:text-muted focus:border-purple focus:outline-none"
        />
      </label>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-xs font-semibold text-warn"
        >
          {error}
        </p>
      )}

      {submitted && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-good/40 bg-good/10 p-3 text-xs text-ink">
          <span className="inline-flex items-center gap-1.5 font-semibold text-good">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Submitted! It&apos;s in the review queue.
          </span>
          <Link href="/account" className="font-semibold text-purple underline">
            Track status in Account →
          </Link>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="wooty-btn-gold px-5 py-2.5 text-sm disabled:opacity-50"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{busy ? "Submitting..." : "Submit for review"}</span>
      </button>
    </form>
  );
}

export function CommunitySubmitForm(props: CommunitySubmitFormProps) {
  const convexEnabled = useConvexEnabled();
  if (!convexEnabled) return null;
  return <CommunitySubmitFormInner {...props} />;
}
