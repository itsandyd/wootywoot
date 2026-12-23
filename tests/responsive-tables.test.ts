import { describe, expect, test } from "bun:test";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { MdxContent, ResponsiveTable } from "../src/components/MdxContent";

describe("ResponsiveTable & MdxContent responsive Markdown tables", () => {
  test("renders standard multi-column table as mobile stacked cards + desktop scroll-wrapped table, preserving rich React nodes", () => {
    const html = renderToStaticMarkup(
      createElement(
        ResponsiveTable,
        null,
        createElement(
          "thead",
          null,
          createElement(
            "tr",
            null,
            createElement("th", null, "Quest"),
            createElement("th", null, "Giver / Location"),
            createElement("th", null, "Requirement"),
            createElement("th", null, "Objective"),
          ),
        ),
        createElement(
          "tbody",
          null,
          createElement(
            "tr",
            null,
            createElement("td", null, createElement("strong", null, "Blackmaw Pouches")),
            createElement(
              "td",
              null,
              createElement("strong", null, "Ekkal"),
              " (near entrance)",
            ),
            createElement("td", null, createElement("code", null, "None")),
            createElement(
              "td",
              null,
              "Collect 5 pouches — ",
              createElement("a", { href: "/guides/blackmaw" }, "route"),
            ),
          ),
          createElement(
            "tr",
            null,
            createElement("td", null, createElement("strong", null, "A Lost Memento")),
            createElement("td", null, "Dropped item inside"),
            createElement("td", null, "Drop-started"),
            createElement(
              "td",
              null,
              createElement("em", null, "Not shared"),
              " — one player only",
            ),
          ),
        ),
      ),
    );

    // Mobile stacked cards container (hidden on md+)
    expect(html).toContain('role="list"');
    expect(html).toContain("space-y-3 md:hidden");
    expect(html).toContain("wooty-mobile-table-card");

    // Two listitem cards rendered for two body rows
    const cardMatches = html.match(/role="listitem"/g) ?? [];
    expect(cardMatches.length).toBe(2);

    // Preserves rich React children inside mobile cards (bold, code, link, em)
    expect(html).toContain("<strong>Blackmaw Pouches</strong>");
    expect(html).toContain("<strong>Ekkal</strong> (near entrance)");
    expect(html).toContain("<code>None</code>");
    expect(html).toContain('<a href="/guides/blackmaw">route</a>');
    expect(html).toContain("<em>Not shared</em>");

    // Renders structured <dt>/<dd> labels for remaining columns
    expect(html).toContain("<dl");
    expect(html).toContain(">Giver / Location</dt>");
    expect(html).toContain(">Requirement</dt>");
    expect(html).toContain(">Objective</dt>");

    // Desktop table wrapped in hidden md:block overflow-x-auto
    expect(html).toContain("wooty-table-scroll hidden overflow-x-auto md:block");
    expect(html).toContain("<table");
    expect(html).toContain("<thead>");
    expect(html).toContain("<tbody>");
  });

  test("compiles real GFM Markdown tables through next-mdx-remote/rsc + remark-gfm into responsive mobile cards + desktop table", async () => {
    const markdown = `
## Slash Commands

| Command | What it does |
| --- | --- |
| \`/wooty open\` | Open your **portal shop** ([guide](/guides/selling-portals-with-wooty-portals)) |
| \`/wooty close\` | Close your shop |
`;

    // MDXRemote is an async Server Component; await it directly as React RSC does
    const mdxEl = (await MDXRemote({
      source: markdown,
      components: { table: ResponsiveTable },
      options: {
        mdxOptions: {
          remarkPlugins: [remarkGfm],
        },
      },
    })) as ReactElement;

    const html = renderToStaticMarkup(mdxEl);

    expect(html).toContain("space-y-3 md:hidden");
    expect(html).toContain("wooty-mobile-table-card");
    expect(html).toContain("<code>/wooty open</code>");
    expect(html).toContain("<strong>portal shop</strong>");
    expect(html).toContain('href="/guides/selling-portals-with-wooty-portals"');
    expect(html).toContain(">What it does</dt>");
    expect(html).toContain("wooty-table-scroll hidden overflow-x-auto md:block");
    expect(html).toContain("<table");

    // Verify MdxContent wrapper itself accepts source and returns a valid element
    const contentEl = MdxContent({ source: markdown });
    expect(contentEl.props.className).toBe("wooty-prose");
  });

  test("gracefully falls back to overflow-x-auto wrapper for headerless, single-column, empty-body, or merged-cell tables", () => {
    // 1. Headerless table (no <thead>)
    const headerlessHtml = renderToStaticMarkup(
      createElement(
        ResponsiveTable,
        null,
        createElement(
          "tbody",
          null,
          createElement(
            "tr",
            null,
            createElement("td", null, "Cell A"),
            createElement("td", null, "Cell B"),
          ),
        ),
      ),
    );
    expect(headerlessHtml).toContain("wooty-table-scroll my-5 overflow-x-auto");
    expect(headerlessHtml).not.toContain("wooty-mobile-table-card");
    expect(headerlessHtml).not.toContain("md:hidden");
    expect(headerlessHtml).toContain("Cell A");
    expect(headerlessHtml).toContain("Cell B");

    // 2. Single-column table (< 2 columns)
    const singleColHtml = renderToStaticMarkup(
      createElement(
        ResponsiveTable,
        null,
        createElement(
          "thead",
          null,
          createElement("tr", null, createElement("th", null, "Only Column")),
        ),
        createElement(
          "tbody",
          null,
          createElement("tr", null, createElement("td", null, "Single value")),
        ),
      ),
    );
    expect(singleColHtml).toContain("wooty-table-scroll my-5 overflow-x-auto");
    expect(singleColHtml).not.toContain("wooty-mobile-table-card");
    expect(singleColHtml).toContain("Only Column");
    expect(singleColHtml).toContain("Single value");

    // 3. Table with colSpan > 1
    const colSpanHtml = renderToStaticMarkup(
      createElement(
        ResponsiveTable,
        null,
        createElement(
          "thead",
          null,
          createElement(
            "tr",
            null,
            createElement("th", null, "Col 1"),
            createElement("th", null, "Col 2"),
          ),
        ),
        createElement(
          "tbody",
          null,
          createElement(
            "tr",
            null,
            createElement("td", { colSpan: 2 }, "Merged row"),
          ),
        ),
      ),
    );
    expect(colSpanHtml).toContain("wooty-table-scroll my-5 overflow-x-auto");
    expect(colSpanHtml).not.toContain("wooty-mobile-table-card");
    expect(colSpanHtml).toContain("Merged row");

    // 4. Empty tbody
    const emptyBodyHtml = renderToStaticMarkup(
      createElement(
        ResponsiveTable,
        null,
        createElement(
          "thead",
          null,
          createElement(
            "tr",
            null,
            createElement("th", null, "Col 1"),
            createElement("th", null, "Col 2"),
          ),
        ),
        createElement("tbody", null),
      ),
    );
    expect(emptyBodyHtml).toContain("wooty-table-scroll my-5 overflow-x-auto");
    expect(emptyBodyHtml).not.toContain("wooty-mobile-table-card");
  });
});
