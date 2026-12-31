export type PageRange = { start: number; end: number };
export const searchLimit = 100;

export function defaultRange(count: number): PageRange {
  return { start: 1, end: Math.min(count, searchLimit) };
}

export function rangeError({ start, end }: PageRange, count: number) {
  if (![start, end].every((n) => Number.isInteger(n) && n >= 1 && n <= count))
    return `Enter page numbers from 1 to ${count}.`;
  if (start > end) return "The last page must come after the first.";
  if (end - start >= searchLimit) return `Choose up to ${searchLimit} pages.`;
}

export function rangeLabel({ start, end }: PageRange) {
  return start === end ? `Page ${start}` : `Pages ${start}–${end}`;
}

// Page extraction always visits pages in ascending order.
export function compactPages(pages: number[]) {
  const groups: PageRange[] = [];
  for (const page of pages) {
    const last = groups.at(-1);
    if (last && last.end + 1 === page) last.end = page;
    else groups.push({ start: page, end: page });
  }
  return groups
    .map(({ start, end }) =>
      start === end ? String(start) : `${start}–${end}`,
    )
    .join(", ");
}
