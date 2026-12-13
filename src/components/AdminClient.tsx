"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import {
  BookOpen,
  Check,
  Gamepad2,
  Inbox,
  Link2,
  Puzzle,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import { useConvexEnabled } from "@/components/Providers";
import { getConvexErrorMessage } from "@/lib/convex-error";

type AdminTab = "games" | "addons" | "guides" | "resources" | "submissions";

function AdminClientInner() {
  const { isSignedIn, isLoaded } = useAuth();
  const me = useQuery(api.users.currentUser, isSignedIn ? {} : "skip");
  const isAdmin = me?.role === "admin";

  const bootstrap = useQuery(api.site.getPublicBootstrap);
  const addons = useQuery(api.content.listAddonsAdmin, isAdmin ? {} : "skip");
  const guides = useQuery(api.content.listGuidesAdmin, isAdmin ? {} : "skip");
  const resources = useQuery(api.content.listResources, isAdmin ? {} : "skip");
  const submissions = useQuery(
    api.community.listAllSubmissions,
    isAdmin ? {} : "skip",
  );

  const setCurrentGame = useMutation(api.site.setCurrentGame);
  const upsertGame = useMutation(api.site.upsertGame);
  const upsertAddon = useMutation(api.content.upsertAddon);
  const upsertGuide = useMutation(api.content.upsertGuide);
  const upsertResource = useMutation(api.content.upsertResource);
  const removeResource = useMutation(api.content.removeResource);
  const reviewSubmission = useMutation(api.community.reviewSubmission);

  const [tab, setTab] = useState<AdminTab>("games");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New game form
  const [gameSlug, setGameSlug] = useState("");
  const [gameName, setGameName] = useState("");
  const [gameDesc, setGameDesc] = useState("");

  // New add-on form
  const [addonSlug, setAddonSlug] = useState("");
  const [addonName, setAddonName] = useState("");
  const [addonGame, setAddonGame] = useState("wow-forever");
  const [addonTagline, setAddonTagline] = useState("");
  const [addonAuthor, setAddonAuthor] = useState("Andrew");
  const [addonStatus, setAddonStatus] = useState<"released" | "coming-soon">(
    "released",
  );
  const [addonOfficial, setAddonOfficial] = useState(true);
  const [addonVersion, setAddonVersion] = useState("");
  const [addonGameVersion, setAddonGameVersion] = useState("");
  const [addonCurseForgeUrl, setAddonCurseForgeUrl] = useState("");
  const [addonGithubRepo, setAddonGithubRepo] = useState("");
  const [addonBody, setAddonBody] = useState("");

  // New guide form
  const [guideSlug, setGuideSlug] = useState("");
  const [guideTitle, setGuideTitle] = useState("");
  const [guideGame, setGuideGame] = useState("wow-forever");
  const [guideTopic, setGuideTopic] = useState("Add-ons");
  const [guideSummary, setGuideSummary] = useState("");
  const [guideVideoId, setGuideVideoId] = useState("");
  const [guideDraft, setGuideDraft] = useState(false);
  const [guideBody, setGuideBody] = useState("");

  // New resource form
  const [resSlug, setResSlug] = useState("");
  const [resKind, setResKind] = useState<"link" | "tool">("link");
  const [resTitle, setResTitle] = useState("");
  const [resGame, setResGame] = useState("all");
  const [resHref, setResHref] = useState("");
  const [resTag, setResTag] = useState("Link");
  const [resDesc, setResDesc] = useState("");

  if (!isLoaded) {
    return <p className="text-sm text-muted">Loading admin...</p>;
  }

  if (!isSignedIn) {
    return (
      <section className="wooty-card mx-auto max-w-lg space-y-4 p-8 text-center">
        <Shield className="mx-auto h-10 w-10 text-gold" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-ink">Admin Sign-in Required</h1>
        <p className="text-sm text-muted">
          Sign in with an admin account to manage games, content, and
          submissions.
        </p>
        <Link href="/sign-in" className="wooty-btn-gold px-5 py-2.5 text-sm">
          Sign in
        </Link>
      </section>
    );
  }

  if (me === undefined) {
    return <p className="text-sm text-muted">Checking permissions...</p>;
  }

  if (!isAdmin) {
    return (
      <section className="wooty-card mx-auto max-w-lg space-y-3 p-8 text-center">
        <Shield className="mx-auto h-10 w-10 text-warn" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-ink">Admin Access Only</h1>
        <p className="text-sm text-muted">
          Your account ({me?.email ?? me?.name}) has member access. Ask Andrew
          to add your email to <code>ADMIN_EMAILS</code> in Convex if you need
          admin permissions.
        </p>
        <Link href="/account" className="wooty-btn-surface px-4 py-2 text-sm">
          Go to Account
        </Link>
      </section>
    );
  }

  const allGames = bootstrap?.allGames ?? [];
  const currentGameId = bootstrap?.settings?.currentGameId ?? "wow-forever";

  async function runAction(label: string, fn: () => Promise<unknown>) {
    setNotice(null);
    setError(null);
    try {
      await fn();
      setNotice(label);
    } catch (err) {
      setError(getConvexErrorMessage(err, "Action failed."));
    }
  }

  function handleAddGame(e: FormEvent) {
    e.preventDefault();
    void runAction(`Saved game "${gameName}"`, async () => {
      await upsertGame({
        slug: gameSlug,
        name: gameName,
        description: gameDesc || undefined,
        active: true,
        order: allGames.length + 1,
      });
      setGameSlug("");
      setGameName("");
      setGameDesc("");
    });
  }

  function handleAddAddon(e: FormEvent) {
    e.preventDefault();
    void runAction(`Saved add-on "${addonName}"`, async () => {
      await upsertAddon({
        slug: addonSlug,
        name: addonName,
        game: addonGame,
        tagline: addonTagline,
        status: addonStatus,
        official: addonOfficial,
        logo: "wooty",
        theme: "wooty",
        version: addonVersion || undefined,
        gameVersion: addonGameVersion || undefined,
        curseForgeUrl: addonCurseForgeUrl || undefined,
        githubRepo: addonGithubRepo || undefined,
        author: addonAuthor,
        highlights: [],
        bodyMarkdown: addonBody || `## ${addonName}\n\n${addonTagline}`,
        order: (addons?.length ?? 0) + 1,
      });
      setAddonSlug("");
      setAddonName("");
      setAddonTagline("");
      setAddonVersion("");
      setAddonGameVersion("");
      setAddonCurseForgeUrl("");
      setAddonGithubRepo("");
      setAddonBody("");
    });
  }

  function handleAddGuide(e: FormEvent) {
    e.preventDefault();
    void runAction(`Saved guide "${guideTitle}"`, async () => {
      await upsertGuide({
        slug: guideSlug,
        title: guideTitle,
        game: guideGame,
        topic: guideTopic,
        summary: guideSummary,
        draft: guideDraft,
        author: me?.name ?? "Andrew",
        readingTime: "3 min",
        videoId: guideVideoId || undefined,
        bodyMarkdown: guideBody || `## ${guideTitle}\n\n${guideSummary}`,
      });
      setGuideSlug("");
      setGuideTitle("");
      setGuideSummary("");
      setGuideVideoId("");
      setGuideBody("");
    });
  }

  function handleAddResource(e: FormEvent) {
    e.preventDefault();
    void runAction(`Saved resource "${resTitle}"`, async () => {
      await upsertResource({
        slug: resSlug,
        kind: resKind,
        title: resTitle,
        description: resDesc,
        href: resKind === "link" ? resHref || undefined : undefined,
        tag: resKind === "link" ? resTag || "Link" : undefined,
        status: resKind === "tool" ? "Planned" : undefined,
        icon: resKind === "tool" ? "map" : undefined,
        game: resGame,
        order: 99,
      });
      setResSlug("");
      setResTitle("");
      setResHref("");
      setResDesc("");
    });
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Gamepad2 }> = [
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "addons", label: "Add-ons", icon: Puzzle },
    { id: "guides", label: "Guides", icon: BookOpen },
    { id: "resources", label: "Resources", icon: Link2 },
    { id: "submissions", label: "Submissions", icon: Inbox },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-gold">
          Convex Live CMS
        </p>
        <h1 className="text-3xl font-bold text-ink">Wooty Admin</h1>
        <p className="text-sm text-muted">
          Switch the active game, publish guides or add-ons, update resources,
          and review member submissions — live without redeploying.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setNotice(null);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? "border-2 border-outline bg-gold text-[#1c1338]"
                  : "border border-line bg-surface-2 text-muted hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="rounded-xl border border-good/40 bg-good/10 px-4 py-2.5 text-xs font-semibold text-good">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-warn/40 bg-warn/10 px-4 py-2.5 text-xs font-semibold text-warn">
          {error}
        </div>
      )}

      {tab === "games" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="wooty-card space-y-4 p-6">
            <h2 className="text-xl font-bold text-ink">Configured Games</h2>
            <ul className="space-y-2.5">
              {allGames.map((g) => {
                const isCurrent = g.slug === currentGameId;
                return (
                  <li
                    key={g._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-ink">
                          {g.name}
                        </span>
                        <code className="text-xs text-muted">{g.slug}</code>
                        {isCurrent && (
                          <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-[#1c1338]">
                            Now playing
                          </span>
                        )}
                      </div>
                      {g.description && (
                        <p className="mt-1 text-xs text-muted">
                          {g.description}
                        </p>
                      )}
                    </div>
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(`Switched current game to ${g.name}`, () =>
                            setCurrentGame({ gameSlug: g.slug }),
                          )
                        }
                        className="wooty-btn-gold px-3 py-1.5 text-xs"
                      >
                        Set as Now playing
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="wooty-card space-y-4 p-6">
            <h2 className="text-xl font-bold text-ink">Add or Update a Game</h2>
            <form onSubmit={handleAddGame} className="space-y-3">
              <label className="block space-y-1 text-xs font-semibold text-ink">
                <span>Slug (e.g. path-of-exile-2)</span>
                <input
                  type="text"
                  required
                  value={gameSlug}
                  onChange={(e) => setGameSlug(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-ink">
                <span>Display Name</span>
                <input
                  type="text"
                  required
                  value={gameName}
                  onChange={(e) => setGameName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-ink">
                <span>Description (optional)</span>
                <input
                  type="text"
                  value={gameDesc}
                  onChange={(e) => setGameDesc(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </label>
              <button type="submit" className="wooty-btn-gold px-4 py-2 text-sm">
                Save game
              </button>
            </form>
          </section>
        </div>
      )}

      {tab === "addons" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="wooty-card space-y-3 p-6">
            <h2 className="text-xl font-bold text-ink">
              Existing Add-ons ({addons?.length ?? 0})
            </h2>
            <ul className="space-y-2.5 text-sm">
              {addons?.map((a) => (
                <li
                  key={a._id}
                  className="rounded-xl border border-line bg-surface-2 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-ink">{a.name}</span>
                    <span className="text-xs text-muted">
                      {a.game} · {a.draft ? "DRAFT" : a.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{a.tagline}</p>
                  {a.todos.length > 0 && (
                    <details className="mt-2.5 rounded-lg border border-warn/30 bg-warn/10 p-2.5 text-xs">
                      <summary className="cursor-pointer font-semibold text-warn">
                        Internal TODOs ({a.todos.length})
                      </summary>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted">
                        {a.todos.map((todo) => (
                          <li key={todo}>{todo}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="wooty-card space-y-4 p-6">
            <h2 className="text-xl font-bold text-ink">Add / Update Add-on</h2>
            <form onSubmit={handleAddAddon} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Slug (e.g. wooty-loot)"
                  value={addonSlug}
                  onChange={(e) => setAddonSlug(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
                <input
                  type="text"
                  required
                  placeholder="Name"
                  value={addonName}
                  onChange={(e) => setAddonName(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={addonGame}
                  onChange={(e) => setAddonGame(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                >
                  {allGames.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <select
                  value={addonStatus}
                  onChange={(e) =>
                    setAddonStatus(
                      e.target.value as "released" | "coming-soon",
                    )
                  }
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                >
                  <option value="released">Released</option>
                  <option value="coming-soon">Coming soon</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Tagline"
                value={addonTagline}
                onChange={(e) => setAddonTagline(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Author"
                  value={addonAuthor}
                  onChange={(e) => setAddonAuthor(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
                <input
                  type="text"
                  placeholder="Version (e.g. 1.0.0)"
                  value={addonVersion}
                  onChange={(e) => setAddonVersion(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
                <input
                  type="text"
                  placeholder="Game version"
                  value={addonGameVersion}
                  onChange={(e) => setAddonGameVersion(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="url"
                  placeholder="CurseForge URL (optional)"
                  value={addonCurseForgeUrl}
                  onChange={(e) => setAddonCurseForgeUrl(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
                <input
                  type="text"
                  placeholder="GitHub repo (owner/repo)"
                  value={addonGithubRepo}
                  onChange={(e) => setAddonGithubRepo(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={addonOfficial}
                  onChange={(e) => setAddonOfficial(e.target.checked)}
                />
                Official Wooty add-on
              </label>
              <textarea
                rows={4}
                placeholder="Markdown body"
                value={addonBody}
                onChange={(e) => setAddonBody(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink"
              />
              <button type="submit" className="wooty-btn-gold px-4 py-2 text-sm">
                Save add-on
              </button>
            </form>
          </section>
        </div>
      )}

      {tab === "guides" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="wooty-card space-y-3 p-6">
            <h2 className="text-xl font-bold text-ink">
              Existing Guides ({guides?.length ?? 0})
            </h2>
            <ul className="space-y-2.5 text-sm">
              {guides?.map((g) => (
                <li
                  key={g._id}
                  className="rounded-xl border border-line bg-surface-2 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-ink">{g.title}</span>
                    <span className="text-xs text-muted">
                      {g.game} · {g.draft ? "DRAFT" : "LIVE"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{g.summary}</p>
                  {g.todos.length > 0 && (
                    <details className="mt-2.5 rounded-lg border border-warn/30 bg-warn/10 p-2.5 text-xs">
                      <summary className="cursor-pointer font-semibold text-warn">
                        Internal TODOs ({g.todos.length})
                      </summary>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted">
                        {g.todos.map((todo) => (
                          <li key={todo}>{todo}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="wooty-card space-y-4 p-6">
            <h2 className="text-xl font-bold text-ink">Add / Update Guide</h2>
            <form onSubmit={handleAddGuide} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Slug"
                  value={guideSlug}
                  onChange={(e) => setGuideSlug(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
                <input
                  type="text"
                  required
                  placeholder="Title"
                  value={guideTitle}
                  onChange={(e) => setGuideTitle(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={guideGame}
                  onChange={(e) => setGuideGame(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                >
                  {allGames.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <select
                  value={guideTopic}
                  onChange={(e) => setGuideTopic(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                >
                  {["Add-ons", "Dungeons", "Classes", "Leveling", "PvP"].map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ),
                  )}
                </select>
                <input
                  type="text"
                  placeholder="YouTube Video ID (optional)"
                  value={guideVideoId}
                  onChange={(e) => setGuideVideoId(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Short summary"
                value={guideSummary}
                onChange={(e) => setGuideSummary(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
              />
              <label className="flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={guideDraft}
                  onChange={(e) => setGuideDraft(e.target.checked)}
                />
                Mark as draft
              </label>
              <textarea
                rows={5}
                placeholder="Guide markdown content"
                value={guideBody}
                onChange={(e) => setGuideBody(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink"
              />
              <button type="submit" className="wooty-btn-gold px-4 py-2 text-sm">
                Save guide
              </button>
            </form>
          </section>
        </div>
      )}

      {tab === "resources" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="wooty-card space-y-3 p-6">
            <h2 className="text-xl font-bold text-ink">Resources &amp; Tools</h2>
            <ul className="space-y-2.5 text-sm">
              {[...(resources?.links ?? []), ...(resources?.tools ?? [])].map(
                (r) => (
                  <li
                    key={r._id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface-2 p-3.5"
                  >
                    <div>
                      <div className="font-bold text-ink">{r.title}</div>
                      <div className="text-xs text-muted">
                        {r.kind} · {r.game}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${r.title}`}
                      onClick={() =>
                        void runAction(`Removed "${r.title}"`, () =>
                          removeResource({ id: r._id }),
                        )
                      }
                      className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-warn"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ),
              )}
            </ul>
          </section>

          <section className="wooty-card space-y-4 p-6">
            <h2 className="text-xl font-bold text-ink">Add Resource / Tool</h2>
            <form onSubmit={handleAddResource} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Slug"
                  value={resSlug}
                  onChange={(e) => setResSlug(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
                <select
                  value={resKind}
                  onChange={(e) =>
                    setResKind(e.target.value as "link" | "tool")
                  }
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                >
                  <option value="link">Verified Link</option>
                  <option value="tool">Upcoming Web Tool</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Title"
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={resGame}
                  onChange={(e) => setResGame(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                >
                  <option value="all">All games</option>
                  {allGames.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Tag (e.g. GitHub, Wiki)"
                  value={resTag}
                  onChange={(e) => setResTag(e.target.value)}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              </div>
              {resKind === "link" && (
                <input
                  type="url"
                  placeholder="https://..."
                  value={resHref}
                  onChange={(e) => setResHref(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
                />
              )}
              <textarea
                rows={3}
                required
                placeholder="Description"
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink"
              />
              <button type="submit" className="wooty-btn-gold px-4 py-2 text-sm">
                Save resource
              </button>
            </form>
          </section>
        </div>
      )}

      {tab === "submissions" && (
        <section className="wooty-card space-y-4 p-6">
          <h2 className="text-xl font-bold text-ink">
            Community Submissions ({submissions?.length ?? 0})
          </h2>
          {!submissions || submissions.length === 0 ? (
            <p className="text-sm text-muted">No member submissions yet.</p>
          ) : (
            <ul className="space-y-3">
              {submissions.map((sub) => (
                <li
                  key={sub._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface-2 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">{sub.title}</span>
                      <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-semibold text-purple">
                        {sub.kind}
                      </span>
                      <span className="text-xs text-muted">
                        by {sub.submitterName} · {sub.game}
                      </span>
                      <span className="text-xs font-bold uppercase text-gold">
                        {sub.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted">{sub.description}</p>
                    {sub.url && (
                      <a
                        href={sub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-purple underline"
                      >
                        {sub.url}
                      </a>
                    )}
                  </div>

                  {sub.status === "pending" && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(`Approved "${sub.title}"`, () =>
                            reviewSubmission({
                              submissionId: sub._id,
                              status: "approved",
                            }),
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-good/50 bg-good/15 px-3 py-1.5 text-xs font-bold text-good hover:bg-good/25"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(`Rejected "${sub.title}"`, () =>
                            reviewSubmission({
                              submissionId: sub._id,
                              status: "rejected",
                            }),
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-warn/50 bg-warn/15 px-3 py-1.5 text-xs font-bold text-warn hover:bg-warn/25"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Reject
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

export function AdminClient() {
  const convexEnabled = useConvexEnabled();
  if (!convexEnabled) {
    return (
      <div className="wooty-card p-6 text-sm text-muted">
        Convex + Clerk environment variables are not configured in this
        environment yet.
      </div>
    );
  }
  return <AdminClientInner />;
}
