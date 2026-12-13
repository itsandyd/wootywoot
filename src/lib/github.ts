export interface GitHubRelease {
  id: number;
  tagName: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  body: string;
}

interface GitHubReleaseApiItem {
  id: number;
  tag_name: string;
  name: string | null;
  published_at: string | null;
  html_url: string;
  body: string | null;
  draft: boolean;
}

export async function fetchGitHubReleases(
  repo: string | null,
): Promise<GitHubRelease[]> {
  if (!repo) return [];

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "wootywoot-site",
  };

  if (process.env.GITHUB_TOKEN?.trim()) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN.trim()}`;
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${repo}/releases?per_page=8`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6000),
        headers,
      },
    );

    if (!response.ok) {
      return [];
    }

    const items = (await response.json()) as GitHubReleaseApiItem[];
    if (!Array.isArray(items)) return [];

    return items
      .filter((item) => !item.draft)
      .map((item) => ({
        id: item.id,
        tagName: item.tag_name,
        name: item.name?.trim() || item.tag_name,
        publishedAt: item.published_at ?? "",
        htmlUrl: item.html_url,
        body: item.body?.trim() ?? "",
      }));
  } catch {
    return [];
  }
}
