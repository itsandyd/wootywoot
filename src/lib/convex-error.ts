import { ConvexError } from "convex/values";

/**
 * Extracts a clean, user-facing error message from a Convex mutation/query error.
 * Handles both `ConvexError` (preserved in dev & prod) and plain `Error` instances
 * whose messages may contain noisy `[CONVEX ...]` / stack prefixes.
 */
export function getConvexErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (err instanceof ConvexError) {
    if (typeof err.data === "string" && err.data.trim()) {
      return err.data.trim();
    }
    if (
      typeof err.data === "object" &&
      err.data !== null &&
      "message" in err.data &&
      typeof (err.data as { message?: unknown }).message === "string"
    ) {
      const msg = (err.data as { message: string }).message.trim();
      if (msg) return msg;
    }
  }

  if (err instanceof Error && err.message) {
    let msg = err.message
      .replace(/^\[CONVEX [^\]]+\]\s*/i, "")
      .replace(/^\[Request ID: [^\]]+\]\s*/i, "")
      .replace(/^Server Error\s*/i, "")
      .replace(/^Uncaught (?:ConvexError|Error):\s*/i, "")
      .replace(/\s+at\s+\w+\s+\([^)]*\)[\s\S]*$/i, "")
      .replace(/\s+Called by client[\s\S]*$/i, "")
      .trim();

    if (
      (msg.startsWith('"') && msg.endsWith('"')) ||
      (msg.startsWith("'") && msg.endsWith("'"))
    ) {
      msg = msg.slice(1, -1).trim();
    }

    if (msg && msg.toLowerCase() !== "server error") {
      return msg;
    }
  }

  return fallback;
}
