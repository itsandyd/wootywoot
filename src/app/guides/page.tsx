import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, FileEdit, Play } from "lucide-react";
import { getAllGuides, type GuideTopic } from "@/lib/content";

export const metadata: Metadata = {
  title: "WoW Forever Guides",
  description:
    "Written WoW Forever guides in MDX — classes, dungeons, leveling, PvP, and Wooty add-on walkthroughs.",
};

const TOPIC_ORDER: GuideTopic[] = [
  "Add-ons",
  "Dungeons",
  "Classes",
  "Leveling",
  "PvP",
];

export default function GuidesPage() {
  const guides = getAllGuides();

  const grouped = TOPIC_ORDER.map((topic) => ({
    topic,
    items: guides.filter((g) => g.frontmatter.topic === topic),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-purple">
          Written Guides (MDX)
        </p>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          WoW Forever Guides
        </h1>
        <p className="max-w-2xl text-base text-muted">
          Quick-reference guides paired with our YouTube videos and Wooty
          add-ons. Guides marked{" "}
          <span className="rounded bg-warn/20 px-1.5 py-0.5 text-xs font-bold text-warn">
            DRAFT
          </span>{" "}
          are starter v1 placeholders waiting for full write-ups from Andrew and
          the GFG bot.
        </p>
      </header>

      <div className="space-y-10">
        {grouped.map(({ topic, items }) => (
          <section key={topic} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-line pb-2">
              <BookOpen className="h-5 w-5 text-gold" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-ink">{topic}</h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {items.map((guide) => {
                const fm = guide.frontmatter;
                return (
                  <article
                    key={fm.slug}
                    className="wooty-card flex flex-col justify-between p-6 transition-transform duration-150 hover:-translate-y-0.5 hover:border-purple"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {fm.draft && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-warn/20 px-2.5 py-0.5 font-bold text-warn">
                            <FileEdit className="h-3 w-3" aria-hidden="true" />
                            DRAFT PLACEHOLDER
                          </span>
                        )}
                        {fm.videoId && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-semibold text-blue">
                            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                            Paired video
                          </span>
                        )}
                        <span className="text-muted">{fm.readingTime}</span>
                      </div>

                      <h3 className="text-xl font-bold text-ink">
                        <Link
                          href={`/guides/${fm.slug}`}
                          className="hover:text-purple"
                        >
                          {fm.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-muted">{fm.summary}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
                      <span>Updated {fm.updatedAt}</span>
                      <Link
                        href={`/guides/${fm.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-purple hover:underline"
                      >
                        <span>Read guide</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
