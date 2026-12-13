export const COMMENT_COOLDOWN_MS = 15_000;
export const COMMENT_HOURLY_WINDOW_MS = 60 * 60 * 1000;
export const COMMENT_HOURLY_MAX = 10;
export const COMMENT_DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
export const COMMENT_MIN_LENGTH = 1;
export const COMMENT_MAX_LENGTH = 1000;
export const COMMENT_MAX_URLS = 3;
export const TARGET_SLUG_MAX_LENGTH = 120;

export const SUBMISSION_COOLDOWN_MS = 60_000;
export const SUBMISSION_DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;
export const SUBMISSION_DAILY_MAX = 5;
export const SUBMISSION_MAX_PENDING = 5;
export const SUBMISSION_TITLE_MIN_LENGTH = 2;
export const SUBMISSION_TITLE_MAX_LENGTH = 120;
export const SUBMISSION_DESC_MIN_LENGTH = 10;
export const SUBMISSION_DESC_MAX_LENGTH = 1500;
export const SUBMISSION_URL_MAX_LENGTH = 500;

export const BOOKMARK_SLUG_MAX_LENGTH = 120;
export const BOOKMARK_TITLE_MAX_LENGTH = 160;
export const BOOKMARK_MAX_COUNT = 200;

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export type RateLimitResult = { ok: true } | { ok: false; error: string };

const ZERO_WIDTH_PATTERN = /[\u200B-\u200D\uFEFF]/g;
const MULTILINE_CONTROL_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const SINGLELINE_CONTROL_PATTERN = /[\u0000-\u001F\u007F-\u009F]/g;

const URL_PATTERN =
  /(?:https?:\/\/[^\s<>()]+|\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s<>()]*)?|\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|net|org|io|gg|tv|me|co|dev|app|xyz|info|biz|ru|cn|tk|ml|ga|cf|gq|ly|to|sh|cc|link|site|online|shop|click|top)\b(?:\/[^\s<>()]*)?)/gi;

export function stripControlChars(
  input: string,
  options?: { preserveNewlines?: boolean },
): string {
  const withoutZeroWidth = input.replace(ZERO_WIDTH_PATTERN, "");
  if (options?.preserveNewlines) {
    return withoutZeroWidth
      .replace(/\r\n?/g, "\n")
      .replace(/\t/g, " ")
      .replace(MULTILINE_CONTROL_PATTERN, "");
  }
  return withoutZeroWidth.replace(SINGLELINE_CONTROL_PATTERN, "");
}

export function normalizeForDuplicateCheck(input: string): string {
  return stripControlChars(input, { preserveNewlines: true })
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function countUrls(text: string): number {
  const matches = text.match(URL_PATTERN);
  return matches ? matches.length : 0;
}

export function validateSlug(
  rawSlug: string,
  label = "Slug",
  maxLength = TARGET_SLUG_MAX_LENGTH,
): ValidationResult<string> {
  const cleaned = stripControlChars(rawSlug).trim();
  if (cleaned.length < 1 || cleaned.length > maxLength) {
    return {
      ok: false,
      error: `${label} must be between 1 and ${maxLength} characters.`,
    };
  }
  return { ok: true, value: cleaned };
}

export function validateCommentInput(args: {
  targetSlug: string;
  body: string;
}): ValidationResult<{ targetSlug: string; body: string }> {
  const slugCheck = validateSlug(
    args.targetSlug,
    "Target slug",
    TARGET_SLUG_MAX_LENGTH,
  );
  if (!slugCheck.ok) return slugCheck;

  const cleanedBody = stripControlChars(args.body, {
    preserveNewlines: true,
  }).trim();

  if (
    cleanedBody.length < COMMENT_MIN_LENGTH ||
    cleanedBody.length > COMMENT_MAX_LENGTH
  ) {
    return {
      ok: false,
      error: `Comment must be between ${COMMENT_MIN_LENGTH} and ${COMMENT_MAX_LENGTH} characters.`,
    };
  }

  if (countUrls(cleanedBody) > COMMENT_MAX_URLS) {
    return {
      ok: false,
      error: `Comments can include at most ${COMMENT_MAX_URLS} links.`,
    };
  }

  return {
    ok: true,
    value: { targetSlug: slugCheck.value, body: cleanedBody },
  };
}

export interface RecentCommentSample {
  targetType: string;
  targetSlug: string;
  body: string;
  createdAt: number;
}

export function checkCommentRateLimit(params: {
  isAdmin: boolean;
  now: number;
  targetType: string;
  targetSlug: string;
  body: string;
  recentComments: readonly RecentCommentSample[];
}): RateLimitResult {
  const { isAdmin, now, targetType, targetSlug, body, recentComments } = params;

  if (!isAdmin) {
    let newestTs = -Infinity;
    let hourlyCount = 0;

    for (const item of recentComments) {
      const age = now - item.createdAt;
      if (item.createdAt > newestTs) newestTs = item.createdAt;
      if (age < COMMENT_HOURLY_WINDOW_MS) {
        hourlyCount += 1;
      }
    }

    if (newestTs !== -Infinity) {
      const elapsed = now - newestTs;
      if (elapsed < COMMENT_COOLDOWN_MS) {
        const waitSec = Math.max(
          1,
          Math.ceil((COMMENT_COOLDOWN_MS - elapsed) / 1000),
        );
        return {
          ok: false,
          error: `Please wait ${waitSec}s before posting another comment.`,
        };
      }
    }

    if (hourlyCount >= COMMENT_HOURLY_MAX) {
      return {
        ok: false,
        error: `You've reached the limit of ${COMMENT_HOURLY_MAX} comments per hour. Please try again later.`,
      };
    }
  }

  const normalizedBody = normalizeForDuplicateCheck(body);
  const hasDuplicate = recentComments.some(
    (item) =>
      item.targetType === targetType &&
      item.targetSlug === targetSlug &&
      now - item.createdAt < COMMENT_DUPLICATE_WINDOW_MS &&
      normalizeForDuplicateCheck(item.body) === normalizedBody,
  );

  if (hasDuplicate) {
    return {
      ok: false,
      error: "You already posted that comment here recently.",
    };
  }

  return { ok: true };
}

export function validateSubmissionUrl(
  rawUrl: string | undefined,
): ValidationResult<string | undefined> {
  if (rawUrl === undefined) return { ok: true, value: undefined };
  const cleaned = stripControlChars(rawUrl).trim();
  if (!cleaned) return { ok: true, value: undefined };

  if (cleaned.length > SUBMISSION_URL_MAX_LENGTH) {
    return {
      ok: false,
      error: `URL must be ${SUBMISSION_URL_MAX_LENGTH} characters or fewer.`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      ok: false,
      error: "Please enter a valid http:// or https:// URL.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "URL must start with http:// or https://.",
    };
  }

  if (
    !parsed.hostname ||
    !parsed.hostname.includes(".") ||
    parsed.hostname.startsWith(".") ||
    parsed.hostname.endsWith(".")
  ) {
    return {
      ok: false,
      error: "Please enter a valid http:// or https:// URL.",
    };
  }

  return { ok: true, value: cleaned };
}

export function validateSubmissionInput(args: {
  title: string;
  game: string;
  url?: string;
  description: string;
}): ValidationResult<{
  title: string;
  game: string;
  url: string | undefined;
  description: string;
}> {
  const title = stripControlChars(args.title).trim();
  if (
    title.length < SUBMISSION_TITLE_MIN_LENGTH ||
    title.length > SUBMISSION_TITLE_MAX_LENGTH
  ) {
    return {
      ok: false,
      error: `Title must be between ${SUBMISSION_TITLE_MIN_LENGTH} and ${SUBMISSION_TITLE_MAX_LENGTH} characters.`,
    };
  }

  const description = stripControlChars(args.description, {
    preserveNewlines: true,
  }).trim();
  if (
    description.length < SUBMISSION_DESC_MIN_LENGTH ||
    description.length > SUBMISSION_DESC_MAX_LENGTH
  ) {
    return {
      ok: false,
      error: `Description must be between ${SUBMISSION_DESC_MIN_LENGTH} and ${SUBMISSION_DESC_MAX_LENGTH} characters.`,
    };
  }

  const urlCheck = validateSubmissionUrl(args.url);
  if (!urlCheck.ok) return urlCheck;

  const game = stripControlChars(args.game).trim() || "all";

  return {
    ok: true,
    value: {
      title,
      game,
      url: urlCheck.value,
      description,
    },
  };
}

export interface RecentSubmissionSample {
  createdAt: number;
}

export interface PendingSubmissionSample {
  kind: string;
  title: string;
}

export function checkSubmissionRateLimit(params: {
  isAdmin: boolean;
  now: number;
  kind: string;
  title: string;
  recentSubmissions: readonly RecentSubmissionSample[];
  pendingSubmissions: readonly PendingSubmissionSample[];
}): RateLimitResult {
  const {
    isAdmin,
    now,
    kind,
    title,
    recentSubmissions,
    pendingSubmissions,
  } = params;

  const normalizedTitle = normalizeForDuplicateCheck(title);
  const hasDuplicatePending = pendingSubmissions.some(
    (item) =>
      item.kind === kind &&
      normalizeForDuplicateCheck(item.title) === normalizedTitle,
  );
  if (hasDuplicatePending) {
    return {
      ok: false,
      error:
        "You already have a pending submission with that type and title.",
    };
  }

  if (!isAdmin) {
    if (pendingSubmissions.length >= SUBMISSION_MAX_PENDING) {
      return {
        ok: false,
        error: `You can have at most ${SUBMISSION_MAX_PENDING} pending submissions at a time. Please wait for review.`,
      };
    }

    let newestTs = -Infinity;
    let dailyCount = 0;

    for (const item of recentSubmissions) {
      if (item.createdAt > newestTs) newestTs = item.createdAt;
      if (now - item.createdAt < SUBMISSION_DAILY_WINDOW_MS) {
        dailyCount += 1;
      }
    }

    if (newestTs !== -Infinity) {
      const elapsed = now - newestTs;
      if (elapsed < SUBMISSION_COOLDOWN_MS) {
        const waitSec = Math.max(
          1,
          Math.ceil((SUBMISSION_COOLDOWN_MS - elapsed) / 1000),
        );
        return {
          ok: false,
          error: `Please wait ${waitSec}s before submitting another item.`,
        };
      }
    }

    if (dailyCount >= SUBMISSION_DAILY_MAX) {
      return {
        ok: false,
        error: `You've reached the limit of ${SUBMISSION_DAILY_MAX} submissions per 24 hours. Please try again tomorrow.`,
      };
    }
  }

  return { ok: true };
}

export function validateBookmarkInput(args: {
  itemSlug: string;
  itemTitle: string;
  itemGame?: string;
}): ValidationResult<{
  itemSlug: string;
  itemTitle: string;
  itemGame: string | undefined;
}> {
  const slugCheck = validateSlug(
    args.itemSlug,
    "Bookmark slug",
    BOOKMARK_SLUG_MAX_LENGTH,
  );
  if (!slugCheck.ok) return slugCheck;

  const itemTitle = stripControlChars(args.itemTitle).trim();
  if (itemTitle.length < 1 || itemTitle.length > BOOKMARK_TITLE_MAX_LENGTH) {
    return {
      ok: false,
      error: `Bookmark title must be between 1 and ${BOOKMARK_TITLE_MAX_LENGTH} characters.`,
    };
  }

  const itemGame = args.itemGame
    ? stripControlChars(args.itemGame).trim() || undefined
    : undefined;

  return {
    ok: true,
    value: {
      itemSlug: slugCheck.value,
      itemTitle,
      itemGame,
    },
  };
}

export function checkBookmarkLimit(params: {
  isAdmin: boolean;
  currentCount: number;
}): RateLimitResult {
  if (!params.isAdmin && params.currentCount >= BOOKMARK_MAX_COUNT) {
    return {
      ok: false,
      error: `You've reached the limit of ${BOOKMARK_MAX_COUNT} saved bookmarks. Remove one to save another.`,
    };
  }
  return { ok: true };
}
