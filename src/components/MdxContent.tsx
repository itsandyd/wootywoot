import { isValidElement, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { slugifyHeading } from "@/lib/guide-topics";

function extractNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return "";
}

export function MdxContent({ source }: { source: string }) {
  const seen = new Map<string, number>();

  const components = {
    h2: ({ children, id, className, ...props }: ComponentPropsWithoutRef<"h2">) => {
      let resolvedId = id;
      if (!resolvedId) {
        const baseId = slugifyHeading(extractNodeText(children));
        if (baseId) {
          const count = seen.get(baseId) ?? 0;
          seen.set(baseId, count + 1);
          resolvedId = count === 0 ? baseId : `${baseId}-${count + 1}`;
        }
      }
      return (
        <h2
          id={resolvedId}
          className={`scroll-mt-24 ${className ?? ""}`.trim()}
          {...props}
        >
          {children}
        </h2>
      );
    },
  };

  return (
    <div className="wooty-prose">
      <MDXRemote
        source={source}
        components={components}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
          },
        }}
      />
    </div>
  );
}
