import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

describe("Homepage Guides + Community card layout", () => {
  const homeSource = readFileSync(
    path.join(process.cwd(), "src/app/page.tsx"),
    "utf8",
  );

  test("aligns the Guides + Community split to items-start so the community card sizes to content", () => {
    expect(homeSource).toContain(
      '<section className="grid items-start gap-5 lg:grid-cols-3">',
    );
  });

  test("keeps the Hang out with Wooty aside compact, sticky on desktop, and free of justify-between", () => {
    const asideMatch = homeSource.match(/<aside\s+className="([^"]+)"/);
    expect(asideMatch).not.toBeNull();
    const asideClasses = asideMatch![1].split(/\s+/);

    expect(asideClasses).toContain("self-start");
    expect(asideClasses).toContain("lg:sticky");
    expect(asideClasses).toContain("lg:top-24");
    expect(asideClasses).not.toContain("justify-between");
  });

  test("caps homepage guides preview at 4 and shows total count in Browse all when more than 4 exist", () => {
    expect(homeSource).toContain("guides.slice(0, 4)");
    expect(homeSource).toContain(
      'guides.length > 4 ? `Browse all (${guides.length}) →` : "Browse all →"',
    );
  });
});
