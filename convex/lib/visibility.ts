export interface Draftable {
  draft?: boolean;
}

export interface CreditEntry {
  name: string;
  role: string;
  todo?: boolean;
}

const TODO_PATTERN = /\btodo\b/i;

export function isPublished<T extends Draftable>(
  doc: T | null | undefined,
): doc is T {
  return Boolean(doc) && doc?.draft !== true;
}

export function filterPublished<T extends Draftable>(
  docs: readonly T[],
): T[] {
  return docs.filter((doc) => doc.draft !== true);
}

/**
 * Removes any internal TODO annotations or placeholder credit rows before
 * rendering credits on public pages (defense-in-depth alongside clean seed/DB rows).
 */
export function sanitizePublicCredits(
  credits: readonly CreditEntry[],
): Array<{ name: string; role: string }> {
  const result: Array<{ name: string; role: string }> = [];

  for (const credit of credits) {
    const cleanedRole = credit.role
      .replace(/\s*\(\s*TODO:[^)]*\)/gi, "")
      .trim();

    if (!cleanedRole || TODO_PATTERN.test(cleanedRole)) {
      continue;
    }

    result.push({ name: credit.name, role: cleanedRole });
  }

  return result;
}

/**
 * Excludes internal TODO placeholder bullets before rendering add-on highlights publicly.
 */
export function sanitizePublicHighlights(
  highlights: readonly string[],
): string[] {
  return highlights.filter((item) => !TODO_PATTERN.test(item));
}

/**
 * Empties internal `todos` arrays before returning documents from public queries
 * so internal TODO notes never appear in HTML or Next.js RSC payloads.
 */
export function stripPublicTodos<T extends { todos: string[] }>(doc: T): T {
  return {
    ...doc,
    todos: [],
  };
}

export function stripPublicTodosList<T extends { todos: string[] }>(
  docs: readonly T[],
): T[] {
  return docs.map(stripPublicTodos);
}
