import {
  Children,
  Fragment,
  isValidElement,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { slugifyHeading } from "@/lib/guide-topics";

interface TableCellProps {
  children?: ReactNode;
  colSpan?: number;
  rowSpan?: number;
}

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

function getChildElements(
  node: ReactNode,
): ReactElement<TableCellProps>[] {
  const result: ReactElement<TableCellProps>[] = [];

  for (const child of Children.toArray(node)) {
    if (!isValidElement<TableCellProps>(child)) continue;
    if (child.type === Fragment) {
      result.push(...getChildElements(child.props.children));
    } else {
      result.push(child);
    }
  }

  return result;
}

function getElementTag(el: ReactElement): string | null {
  return typeof el.type === "string" ? el.type.toLowerCase() : null;
}

function hasMergedSpan(el: ReactElement<TableCellProps>): boolean {
  return (
    (typeof el.props.colSpan === "number" && el.props.colSpan > 1) ||
    (typeof el.props.rowSpan === "number" && el.props.rowSpan > 1)
  );
}

interface ParsedTable {
  headers: ReactNode[];
  rows: ReactNode[][];
}

function parseStandardTable(children: ReactNode): ParsedTable | null {
  const sections = getChildElements(children);
  let thead: ReactElement<TableCellProps> | null = null;
  let tbody: ReactElement<TableCellProps> | null = null;

  for (const section of sections) {
    const tag = getElementTag(section);
    if (tag === "thead" && !thead) {
      thead = section;
    } else if (tag === "tbody" && !tbody) {
      tbody = section;
    } else {
      return null;
    }
  }

  if (!thead || !tbody) return null;

  const headerRows = getChildElements(thead.props.children).filter(
    (el) => getElementTag(el) === "tr",
  );
  if (headerRows.length !== 1) return null;

  const headerCells = getChildElements(headerRows[0].props.children).filter(
    (el) => {
      const tag = getElementTag(el);
      return tag === "th" || tag === "td";
    },
  );

  if (headerCells.length < 2 || headerCells.some(hasMergedSpan)) {
    return null;
  }

  const bodyRowElements = getChildElements(tbody.props.children).filter(
    (el) => getElementTag(el) === "tr",
  );
  if (bodyRowElements.length === 0) return null;

  const rows: ReactNode[][] = [];
  for (const rowEl of bodyRowElements) {
    const cellElements = getChildElements(rowEl.props.children).filter((el) => {
      const tag = getElementTag(el);
      return tag === "td" || tag === "th";
    });
    if (cellElements.length === 0 || cellElements.some(hasMergedSpan)) {
      return null;
    }
    rows.push(cellElements.map((cell) => cell.props.children));
  }

  return {
    headers: headerCells.map((cell) => cell.props.children),
    rows,
  };
}

export function ResponsiveTable({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"table">) {
  const parsed = parseStandardTable(children);

  if (!parsed) {
    return (
      <div className="wooty-table-scroll my-5 overflow-x-auto">
        <table className={className} {...props}>
          {children}
        </table>
      </div>
    );
  }

  const { headers, rows } = parsed;
  const primaryHeaderLabel = extractNodeText(headers[0]).trim();

  return (
    <div className="my-5">
      <div
        role="list"
        className="space-y-3 md:hidden"
        aria-label={primaryHeaderLabel || "Table"}
      >
        {rows.map((cells, rowIndex) => {
          const titleCell = cells[0];
          const detailCount = Math.max(headers.length, cells.length) - 1;

          return (
            <div
              key={rowIndex}
              role="listitem"
              className="wooty-mobile-table-card rounded-xl border border-line bg-surface-2/75 p-4"
            >
              <div className="border-b border-line/70 pb-2.5">
                {primaryHeaderLabel && (
                  <div className="font-display text-[11px] font-semibold uppercase tracking-wider text-muted">
                    {headers[0]}
                  </div>
                )}
                <div className="mt-0.5 text-[0.98rem] font-semibold leading-snug text-ink break-words">
                  {titleCell}
                </div>
              </div>

              {detailCount > 0 && (
                <dl className="mt-3 space-y-2.5">
                  {Array.from({ length: detailCount }, (_, offset) => {
                    const colIndex = offset + 1;
                    const headerNode = headers[colIndex];
                    const cellNode = cells[colIndex];
                    if (cellNode === undefined && headerNode === undefined) {
                      return null;
                    }
                    const labelText = extractNodeText(headerNode).trim();

                    return (
                      <div
                        key={colIndex}
                        className="flex flex-col gap-0.5 sm:grid sm:grid-cols-[minmax(8.5rem,auto)_1fr] sm:items-baseline sm:gap-x-4"
                      >
                        {labelText && (
                          <dt className="font-display text-[11px] font-semibold uppercase tracking-wider text-muted">
                            {headerNode}
                          </dt>
                        )}
                        <dd className="m-0 text-[0.92rem] leading-relaxed text-ink break-words">
                          {cellNode}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>
          );
        })}
      </div>

      <div className="wooty-table-scroll hidden overflow-x-auto md:block">
        <table className={className} {...props}>
          {children}
        </table>
      </div>
    </div>
  );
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
    table: ResponsiveTable,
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
