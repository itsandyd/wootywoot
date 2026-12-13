import { describe, expect, test } from "bun:test";
import { ConvexError } from "convex/values";
import {
  BOOKMARK_MAX_COUNT,
  COMMENT_COOLDOWN_MS,
  COMMENT_DUPLICATE_WINDOW_MS,
  COMMENT_HOURLY_MAX,
  COMMENT_HOURLY_WINDOW_MS,
  SUBMISSION_COOLDOWN_MS,
  SUBMISSION_DAILY_MAX,
  SUBMISSION_DAILY_WINDOW_MS,
  SUBMISSION_MAX_PENDING,
  checkBookmarkLimit,
  checkCommentRateLimit,
  checkSubmissionRateLimit,
  countUrls,
  normalizeForDuplicateCheck,
  stripControlChars,
  validateBookmarkInput,
  validateCommentInput,
  validateSubmissionInput,
  validateSubmissionUrl,
} from "../convex/lib/rateLimit";
import { getConvexErrorMessage } from "../src/lib/convex-error";

describe("Control character stripping & URL counting", () => {
  test("strips control characters and zero-width chars while preserving newlines when requested", () => {
    expect(stripControlChars("hello\u0000\u0007\u200Bworld")).toBe(
      "helloworld",
    );
    expect(
      stripControlChars("line1\r\nline2\u0000\tindented", {
        preserveNewlines: true,
      }),
    ).toBe("line1\nline2 indented");
    expect(normalizeForDuplicateCheck("  Hello\u200B   WORLD!\n ")).toBe(
      "hello world!",
    );
  });

  test("counts URLs accurately without false positives on version numbers", () => {
    expect(countUrls("Works great on WoW Forever 1.60.1 and v2.2.0!")).toBe(0);
    expect(
      countUrls("Check https://wootywoot.com and http://curseforge.com/wow"),
    ).toBe(2);
    expect(
      countUrls(
        "Visit www.example.com https://a.org http://b.net discord.gg/test",
      ),
    ).toBe(4);
  });
});

describe("Comment validation & rate limiting", () => {
  const NOW = 1_700_000_000_000;

  test("validates comment body, control-char-only text, URL count, and targetSlug", () => {
    expect(
      validateCommentInput({
        targetSlug: "wooty-portals",
        body: "Great addon!\nWorks nicely in Orgrimmar.",
      }),
    ).toEqual({
      ok: true,
      value: {
        targetSlug: "wooty-portals",
        body: "Great addon!\nWorks nicely in Orgrimmar.",
      },
    });

    // Control-char-only body rejected
    const controlOnly = validateCommentInput({
      targetSlug: "wooty-portals",
      body: "\u0000\u0007\u200B\uFEFF   \n\t",
    });
    expect(controlOnly.ok).toBe(false);

    // 3 URLs allowed, 4 URLs rejected
    expect(
      validateCommentInput({
        targetSlug: "wooty-portals",
        body: "https://a.com https://b.com https://c.com",
      }).ok,
    ).toBe(true);
    const tooManyUrls = validateCommentInput({
      targetSlug: "wooty-portals",
      body: "https://a.com https://b.com https://c.com https://d.com",
    });
    expect(tooManyUrls.ok).toBe(false);

    // Slug bounds 1..120
    expect(
      validateCommentInput({ targetSlug: "   ", body: "Hello" }).ok,
    ).toBe(false);
    expect(
      validateCommentInput({ targetSlug: "a".repeat(121), body: "Hello" }).ok,
    ).toBe(false);
    expect(
      validateCommentInput({ targetSlug: "a".repeat(120), body: "Hello" }).ok,
    ).toBe(true);
  });

  test("enforces 15s cooldown for non-admins", () => {
    const blocked = checkCommentRateLimit({
      isAdmin: false,
      now: NOW,
      targetType: "addon",
      targetSlug: "wooty-portals",
      body: "Second comment",
      recentComments: [
        {
          targetType: "addon",
          targetSlug: "wooty-portals",
          body: "First comment",
          createdAt: NOW - 5_000,
        },
      ],
    });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.error).toContain("10s");
    }

    const allowed = checkCommentRateLimit({
      isAdmin: false,
      now: NOW,
      targetType: "addon",
      targetSlug: "wooty-portals",
      body: "Second comment",
      recentComments: [
        {
          targetType: "addon",
          targetSlug: "wooty-portals",
          body: "First comment",
          createdAt: NOW - COMMENT_COOLDOWN_MS,
        },
      ],
    });
    expect(allowed.ok).toBe(true);
  });

  test("enforces 10 comments per hour cap for non-admins", () => {
    const recentTen = Array.from({ length: COMMENT_HOURLY_MAX }, (_, idx) => ({
      targetType: "addon",
      targetSlug: "wooty-portals",
      body: `Comment #${idx}`,
      createdAt: NOW - (idx + 1) * 60_000,
    }));

    const blocked = checkCommentRateLimit({
      isAdmin: false,
      now: NOW,
      targetType: "addon",
      targetSlug: "wooty-portals",
      body: "Eleventh comment",
      recentComments: recentTen,
    });
    expect(blocked.ok).toBe(false);

    // One older than 1 hour means only 9 inside window -> allowed
    const nineInWindow = [
      ...recentTen.slice(0, COMMENT_HOURLY_MAX - 1),
      {
        targetType: "addon",
        targetSlug: "wooty-portals",
        body: "Old comment",
        createdAt: NOW - COMMENT_HOURLY_WINDOW_MS - 1_000,
      },
    ];
    expect(
      checkCommentRateLimit({
        isAdmin: false,
        now: NOW,
        targetType: "addon",
        targetSlug: "wooty-portals",
        body: "Tenth in window",
        recentComments: nineInWindow,
      }).ok,
    ).toBe(true);
  });

  test("rejects duplicate normalized body on same target within 10 minutes", () => {
    const dup = checkCommentRateLimit({
      isAdmin: false,
      now: NOW,
      targetType: "guide",
      targetSlug: "selling-portals-with-wooty-portals",
      body: "  GREAT   guide! ",
      recentComments: [
        {
          targetType: "guide",
          targetSlug: "selling-portals-with-wooty-portals",
          body: "great guide!",
          createdAt: NOW - 60_000,
        },
      ],
    });
    expect(dup.ok).toBe(false);

    // Different target slug -> allowed
    expect(
      checkCommentRateLimit({
        isAdmin: false,
        now: NOW,
        targetType: "guide",
        targetSlug: "other-guide",
        body: "great guide!",
        recentComments: [
          {
            targetType: "guide",
            targetSlug: "selling-portals-with-wooty-portals",
            body: "great guide!",
            createdAt: NOW - 60_000,
          },
        ],
      }).ok,
    ).toBe(true);

    // Same target after 10 minutes -> allowed
    expect(
      checkCommentRateLimit({
        isAdmin: false,
        now: NOW,
        targetType: "guide",
        targetSlug: "selling-portals-with-wooty-portals",
        body: "great guide!",
        recentComments: [
          {
            targetType: "guide",
            targetSlug: "selling-portals-with-wooty-portals",
            body: "great guide!",
            createdAt: NOW - COMMENT_DUPLICATE_WINDOW_MS - 1,
          },
        ],
      }).ok,
    ).toBe(true);
  });

  test("admins bypass cooldown and hourly cap", () => {
    const recentTen = Array.from({ length: COMMENT_HOURLY_MAX }, (_, idx) => ({
      targetType: "addon",
      targetSlug: "wooty-portals",
      body: `Admin note ${idx}`,
      createdAt: NOW - (idx + 1) * 1_000,
    }));

    expect(
      checkCommentRateLimit({
        isAdmin: true,
        now: NOW,
        targetType: "addon",
        targetSlug: "wooty-portals",
        body: "Quick follow-up",
        recentComments: recentTen,
      }).ok,
    ).toBe(true);
  });
});

describe("Submission URL validation & rate limiting", () => {
  const NOW = 1_700_000_000_000;

  test("accepts valid http/https URLs and rejects unsafe or malformed URLs", () => {
    expect(validateSubmissionUrl(undefined)).toEqual({
      ok: true,
      value: undefined,
    });
    expect(validateSubmissionUrl("   ")).toEqual({
      ok: true,
      value: undefined,
    });
    expect(
      validateSubmissionUrl("https://github.com/itsandyd/wooty-portals"),
    ).toEqual({
      ok: true,
      value: "https://github.com/itsandyd/wooty-portals",
    });
    expect(validateSubmissionUrl("http://wootywoot.com/addons").ok).toBe(true);

    expect(validateSubmissionUrl("javascript:alert(1)").ok).toBe(false);
    expect(validateSubmissionUrl("data:text/html,<script>alert(1)</script>").ok).toBe(
      false,
    );
    expect(validateSubmissionUrl("ftp://example.com/file").ok).toBe(false);
    expect(validateSubmissionUrl("not-a-url").ok).toBe(false);
    expect(validateSubmissionUrl("https://localhost").ok).toBe(false);
    expect(
      validateSubmissionUrl(`https://example.com/${"a".repeat(500)}`).ok,
    ).toBe(false);
  });

  test("validates submission title, description, game, and URL", () => {
    expect(
      validateSubmissionInput({
        title: "Wooty Bags",
        game: "wow-forever",
        url: "https://github.com/example/wooty-bags",
        description: "Simple bag sorting add-on built for WoW Forever.",
      }).ok,
    ).toBe(true);

    expect(
      validateSubmissionInput({
        title: "A",
        game: "wow-forever",
        description: "Long enough description here.",
      }).ok,
    ).toBe(false);

    expect(
      validateSubmissionInput({
        title: "Valid Title",
        game: "wow-forever",
        url: "javascript:void(0)",
        description: "Long enough description here.",
      }).ok,
    ).toBe(false);
  });

  test("enforces 60s cooldown, 5/24h cap, 5 pending cap, and duplicate pending guard", () => {
    // 60s cooldown
    expect(
      checkSubmissionRateLimit({
        isAdmin: false,
        now: NOW,
        kind: "addon",
        title: "New Addon",
        recentSubmissions: [{ createdAt: NOW - 30_000 }],
        pendingSubmissions: [],
      }).ok,
    ).toBe(false);

    expect(
      checkSubmissionRateLimit({
        isAdmin: false,
        now: NOW,
        kind: "addon",
        title: "New Addon",
        recentSubmissions: [{ createdAt: NOW - SUBMISSION_COOLDOWN_MS }],
        pendingSubmissions: [],
      }).ok,
    ).toBe(true);

    // 5 per 24h cap
    const fiveToday = Array.from({ length: SUBMISSION_DAILY_MAX }, (_, i) => ({
      createdAt: NOW - (i + 1) * 600_000,
    }));
    expect(
      checkSubmissionRateLimit({
        isAdmin: false,
        now: NOW,
        kind: "resource",
        title: "Sixth Today",
        recentSubmissions: fiveToday,
        pendingSubmissions: [],
      }).ok,
    ).toBe(false);

    // Older than 24h does not count toward daily cap
    expect(
      checkSubmissionRateLimit({
        isAdmin: false,
        now: NOW,
        kind: "resource",
        title: "Next Day",
        recentSubmissions: [
          ...fiveToday.slice(0, SUBMISSION_DAILY_MAX - 1),
          { createdAt: NOW - SUBMISSION_DAILY_WINDOW_MS - 1_000 },
        ],
        pendingSubmissions: [],
      }).ok,
    ).toBe(true);

    // 5 pending cap
    const fivePending = Array.from({ length: SUBMISSION_MAX_PENDING }, (_, i) => ({
      kind: "addon",
      title: `Pending #${i}`,
    }));
    expect(
      checkSubmissionRateLimit({
        isAdmin: false,
        now: NOW,
        kind: "resource",
        title: "Sixth Pending",
        recentSubmissions: [],
        pendingSubmissions: fivePending,
      }).ok,
    ).toBe(false);

    // Duplicate normalized (kind, title) among pending
    expect(
      checkSubmissionRateLimit({
        isAdmin: false,
        now: NOW,
        kind: "addon",
        title: "  wooty   BAGS ",
        recentSubmissions: [],
        pendingSubmissions: [{ kind: "addon", title: "Wooty Bags" }],
      }).ok,
    ).toBe(false);

    // Same title but different kind -> allowed
    expect(
      checkSubmissionRateLimit({
        isAdmin: false,
        now: NOW,
        kind: "guide-idea",
        title: "Wooty Bags",
        recentSubmissions: [],
        pendingSubmissions: [{ kind: "addon", title: "Wooty Bags" }],
      }).ok,
    ).toBe(true);

    // Admin bypasses cooldown, daily cap, and pending cap
    expect(
      checkSubmissionRateLimit({
        isAdmin: true,
        now: NOW,
        kind: "resource",
        title: "Admin Resource",
        recentSubmissions: [
          { createdAt: NOW - 1_000 },
          ...fiveToday,
        ],
        pendingSubmissions: fivePending,
      }).ok,
    ).toBe(true);
  });
});

describe("Bookmark validation & cap", () => {
  test("validates slug and title lengths and strips control chars", () => {
    expect(
      validateBookmarkInput({
        itemSlug: "wooty-portals",
        itemTitle: "Wooty Portals",
        itemGame: "wow-forever",
      }),
    ).toEqual({
      ok: true,
      value: {
        itemSlug: "wooty-portals",
        itemTitle: "Wooty Portals",
        itemGame: "wow-forever",
      },
    });

    expect(
      validateBookmarkInput({
        itemSlug: "a".repeat(121),
        itemTitle: "Valid",
      }).ok,
    ).toBe(false);

    expect(
      validateBookmarkInput({
        itemSlug: "valid",
        itemTitle: "t".repeat(161),
      }).ok,
    ).toBe(false);

    expect(
      validateBookmarkInput({
        itemSlug: "\u0000\u200B",
        itemTitle: "Valid",
      }).ok,
    ).toBe(false);
  });

  test("caps non-admin bookmarks at 200 and lets admins bypass", () => {
    expect(
      checkBookmarkLimit({ isAdmin: false, currentCount: BOOKMARK_MAX_COUNT - 1 })
        .ok,
    ).toBe(true);
    expect(
      checkBookmarkLimit({ isAdmin: false, currentCount: BOOKMARK_MAX_COUNT })
        .ok,
    ).toBe(false);
    expect(
      checkBookmarkLimit({ isAdmin: true, currentCount: BOOKMARK_MAX_COUNT + 50 })
        .ok,
    ).toBe(true);
  });
});

describe("Convex client error formatting", () => {
  test("extracts ConvexError data cleanly and strips noisy server stack prefixes", () => {
    expect(
      getConvexErrorMessage(
        new ConvexError("Please wait 12s before posting another comment."),
      ),
    ).toBe("Please wait 12s before posting another comment.");

    expect(
      getConvexErrorMessage(new ConvexError({ message: "URL is invalid." })),
    ).toBe("URL is invalid.");

    const noisyError = new Error(
      "[CONVEX M(community:addComment)] [Request ID: 123abc] Server Error Uncaught Error: Please wait 10s before posting another comment. at handler (../convex/community.ts:182:13) Called by client",
    );
    expect(getConvexErrorMessage(noisyError)).toBe(
      "Please wait 10s before posting another comment.",
    );

    expect(
      getConvexErrorMessage(new Error("Server Error"), "Could not post."),
    ).toBe("Could not post.");
  });
});
