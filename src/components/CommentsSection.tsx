"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { MessageCircle, Send, Trash2 } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { useConvexEnabled } from "@/components/Providers";
import { getConvexErrorMessage } from "@/lib/convex-error";

interface CommentsSectionProps {
  targetType: "video" | "guide" | "addon";
  targetSlug: string;
}

function formatRelativeDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

function CommentsSectionInner({
  targetType,
  targetSlug,
}: CommentsSectionProps) {
  const { isSignedIn } = useAuth();
  const me = useQuery(api.users.currentUser, isSignedIn ? {} : "skip");
  const comments = useQuery(api.community.listComments, {
    targetType,
    targetSlug,
  });
  const addComment = useMutation(api.community.addComment);
  const removeComment = useMutation(api.community.removeComment);

  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);
    try {
      await addComment({ targetType, targetSlug, body: trimmed });
      setBody("");
    } catch (err) {
      setError(getConvexErrorMessage(err, "Could not post comment."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="comments-heading"
      className="wooty-card space-y-5 p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2 id="comments-heading" className="text-xl font-bold text-ink">
            Community Discussion
          </h2>
        </div>
        {comments && (
          <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-muted">
            {comments.length} {comments.length === 1 ? "comment" : "comments"}
          </span>
        )}
      </div>

      {isSignedIn ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Share a tip, question, or feedback..."
            aria-label="Write a comment"
            className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink placeholder:text-muted focus:border-purple focus:outline-none"
          />
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-xs font-semibold text-warn"
            >
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted">
              Posting as <strong className="text-ink">{me?.name ?? "..."}</strong>
            </span>
            <button
              type="submit"
              disabled={submitting || !body.trim()}
              className="wooty-btn-gold px-4 py-2 text-xs disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{submitting ? "Posting..." : "Post comment"}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 p-4 text-sm">
          <p className="text-muted">
            Sign in with a free Wooty account to post comments and save items to
            your library.
          </p>
          <div className="flex items-center gap-2">
            <Link href="/sign-in" className="wooty-btn-surface px-3.5 py-1.5 text-xs">
              Sign in
            </Link>
            <Link href="/sign-up" className="wooty-btn-gold px-3.5 py-1.5 text-xs">
              Create account
            </Link>
          </div>
        </div>
      )}

      {comments === undefined ? (
        <p className="text-xs text-muted">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted">
          No comments yet — be the first to start the thread.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => {
            const canDelete =
              me && (me._id === comment.userId || me.role === "admin");
            return (
              <li
                key={comment._id}
                className="rounded-xl border border-line bg-surface-2 p-4"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink">
                      {comment.authorName}
                    </span>
                    <span className="text-muted">
                      {formatRelativeDate(comment.createdAt)}
                    </span>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => removeComment({ commentId: comment._id })}
                      aria-label="Delete comment"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-muted hover:bg-surface hover:text-warn"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink">
                  {comment.body}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function CommentsSection(props: CommentsSectionProps) {
  const convexEnabled = useConvexEnabled();
  if (!convexEnabled) return null;
  return <CommentsSectionInner {...props} />;
}
