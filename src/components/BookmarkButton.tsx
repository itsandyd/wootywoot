"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { useConvexEnabled } from "@/components/Providers";

interface BookmarkButtonProps {
  itemType: "video" | "guide" | "addon" | "resource";
  itemSlug: string;
  itemTitle: string;
  itemGame?: string;
}

function BookmarkButtonInner({
  itemType,
  itemSlug,
  itemTitle,
  itemGame,
}: BookmarkButtonProps) {
  const { isSignedIn } = useAuth();
  const [busy, setBusy] = useState(false);

  const saved = useQuery(
    api.community.isBookmarked,
    isSignedIn ? { itemType, itemSlug } : "skip",
  );
  const toggleBookmark = useMutation(api.community.toggleBookmark);

  if (!isSignedIn) {
    return (
      <Link
        href="/sign-in"
        className="wooty-btn-surface inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
      >
        <Bookmark className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
        <span>Sign in to save</span>
      </Link>
    );
  }

  async function handleToggle() {
    setBusy(true);
    try {
      await toggleBookmark({ itemType, itemSlug, itemTitle, itemGame });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleToggle}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
        saved
          ? "border-2 border-outline bg-gold text-[#1c1338]"
          : "wooty-btn-surface"
      }`}
    >
      {saved ? (
        <>
          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Saved</span>
        </>
      ) : (
        <>
          <Bookmark className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span>Save</span>
        </>
      )}
    </button>
  );
}

export function BookmarkButton(props: BookmarkButtonProps) {
  const convexEnabled = useConvexEnabled();
  if (!convexEnabled) return null;
  return <BookmarkButtonInner {...props} />;
}
