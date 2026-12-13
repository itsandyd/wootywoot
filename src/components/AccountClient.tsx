"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Send,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import { useConvexEnabled } from "@/components/Providers";
import { getConvexErrorMessage } from "@/lib/convex-error";

function itemHref(itemType: string, slug: string): string {
  if (itemType === "video") return `/videos/${slug}`;
  if (itemType === "guide") return `/guides/${slug}`;
  if (itemType === "addon") return `/addons/${slug}`;
  return "/resources";
}

function AccountClientInner() {
  const { isSignedIn, isLoaded } = useAuth();
  const me = useQuery(api.users.currentUser, isSignedIn ? {} : "skip");
  const bootstrap = useQuery(api.site.getPublicBootstrap);
  const bookmarks = useQuery(
    api.community.listMyBookmarks,
    isSignedIn ? {} : "skip",
  );
  const submissions = useQuery(
    api.community.listMySubmissions,
    isSignedIn ? {} : "skip",
  );

  const updateProfile = useMutation(api.users.updateProfile);
  const toggleBookmark = useMutation(api.community.toggleBookmark);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [usernameDraft, setUsernameDraft] = useState<string | null>(null);
  const [bioDraft, setBioDraft] = useState<string | null>(null);
  const [favoriteGameDraft, setFavoriteGameDraft] = useState<string | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoaded) {
    return <p className="text-sm text-muted">Loading account...</p>;
  }

  if (!isSignedIn) {
    return (
      <section className="wooty-card mx-auto max-w-lg space-y-4 p-8 text-center">
        <User className="mx-auto h-10 w-10 text-gold" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-ink">Your Wooty Account</h1>
        <p className="text-sm text-muted">
          Create a free account to bookmark videos, guides, and add-ons, join
          discussions, and submit community projects.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/sign-up" className="wooty-btn-gold px-5 py-2.5 text-sm">
            Create account
          </Link>
          <Link href="/sign-in" className="wooty-btn-surface px-5 py-2.5 text-sm">
            Sign in
          </Link>
        </div>
      </section>
    );
  }

  const name = nameDraft ?? me?.name ?? "";
  const username = usernameDraft ?? me?.username ?? "";
  const bio = bioDraft ?? me?.bio ?? "";
  const favoriteGameId = favoriteGameDraft ?? me?.favoriteGameId ?? "";
  const games = bootstrap?.games ?? [];

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(false);
    try {
      await updateProfile({
        name,
        username: username || undefined,
        bio: bio || undefined,
        favoriteGameId: favoriteGameId || undefined,
      });
      setSavedMsg(true);
    } catch (err) {
      setError(getConvexErrorMessage(err, "Could not save profile."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-widest text-purple">
            Member Hub
          </p>
          <h1 className="text-3xl font-bold text-ink">
            {me?.name ? `Welcome, ${me.name}` : "Your Account"}
          </h1>
        </div>
        {me?.role === "admin" && (
          <Link href="/admin" className="wooty-btn-gold px-4 py-2 text-sm">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span>Open Admin Dashboard</span>
          </Link>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile editor */}
        <section className="wooty-card space-y-4 p-6 lg:col-span-1">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="text-xl font-bold text-ink">Profile</h2>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-3.5">
            <label className="block space-y-1 text-xs font-semibold text-ink">
              <span>Display name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setNameDraft(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink focus:border-purple focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-xs font-semibold text-ink">
              <span>Handle / Tag (optional)</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsernameDraft(e.target.value)}
                placeholder="e.g. trollmage"
                className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-purple focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-xs font-semibold text-ink">
              <span>Favorite game</span>
              <select
                value={favoriteGameId}
                onChange={(e) => setFavoriteGameDraft(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink focus:border-purple focus:outline-none"
              >
                <option value="">Not set</option>
                {games.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs font-semibold text-ink">
              <span>Bio (optional)</span>
              <textarea
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBioDraft(e.target.value)}
                placeholder="What games are you playing?"
                className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink placeholder:text-muted focus:border-purple focus:outline-none"
              />
            </label>

            {error && <p className="text-xs font-semibold text-warn">{error}</p>}
            {savedMsg && (
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-good">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Profile updated
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="wooty-btn-gold w-full px-4 py-2 text-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        </section>

        {/* Saved Bookmarks + Submissions */}
        <div className="space-y-6 lg:col-span-2">
          <section className="wooty-card space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-gold" aria-hidden="true" />
                <h2 className="text-xl font-bold text-ink">Saved Library</h2>
              </div>
              <span className="text-xs text-muted">
                {bookmarks?.length ?? 0} saved
              </span>
            </div>

            {!bookmarks || bookmarks.length === 0 ? (
              <p className="text-sm text-muted">
                Nothing saved yet. Click <strong>Save</strong> on any video,
                guide, or add-on to keep it handy here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {bookmarks.map((item) => (
                  <li
                    key={item._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 p-3.5"
                  >
                    <div className="min-w-0">
                      <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[10px] font-bold uppercase text-purple">
                        {item.itemType}
                      </span>
                      <Link
                        href={itemHref(item.itemType, item.itemSlug)}
                        className="mt-1 block truncate font-display text-sm font-bold text-ink hover:text-purple"
                      >
                        {item.itemTitle}
                      </Link>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.itemTitle}`}
                      onClick={() =>
                        toggleBookmark({
                          itemType: item.itemType,
                          itemSlug: item.itemSlug,
                          itemTitle: item.itemTitle,
                          itemGame: item.itemGame,
                        })
                      }
                      className="rounded-lg p-2 text-muted hover:bg-surface hover:text-warn"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="wooty-card space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Send className="h-5 w-5 text-blue" aria-hidden="true" />
                <h2 className="text-xl font-bold text-ink">
                  Your Submissions
                </h2>
              </div>
              <Link
                href="/community"
                className="text-xs font-semibold text-purple hover:underline"
              >
                Submit something new →
              </Link>
            </div>

            {!submissions || submissions.length === 0 ? (
              <p className="text-sm text-muted">
                You haven&apos;t submitted any community add-ons, tools, or
                guide ideas yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {submissions.map((sub) => (
                  <li
                    key={sub._id}
                    className="rounded-xl border border-line bg-surface-2 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-ink">
                        {sub.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          sub.status === "approved"
                            ? "bg-good/20 text-good"
                            : sub.status === "rejected"
                              ? "bg-warn/20 text-warn"
                              : "bg-purple/20 text-purple"
                        }`}
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {sub.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">{sub.description}</p>
                    {sub.reviewNote && (
                      <p className="mt-2 rounded-lg bg-surface p-2 text-xs text-ink">
                        <strong>Note:</strong> {sub.reviewNote}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export function AccountClient() {
  const convexEnabled = useConvexEnabled();
  if (!convexEnabled) {
    return (
      <div className="wooty-card p-6 text-sm text-muted">
        Convex + Clerk environment variables are not configured in this
        environment yet.
      </div>
    );
  }
  return <AccountClientInner />;
}
