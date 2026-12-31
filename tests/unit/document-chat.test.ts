import { expect, test } from "vitest";
import { citationMarkdown, pageNumbers } from "../../lib/document-chat";
test("summary samples include both ends without duplicate pages", () => {
  expect(pageNumbers(1, true)).toEqual([1]);
  const pages = pageNumbers(201, true);
  expect(new Set(pages).size).toBe(16);
  expect(pages[0]).toBe(1);
  expect(pages.at(-1)).toBe(201);
});
test("only supplied pages turn into references", () => {
  expect(
    citationMarkdown("Fact [p. 2] [Page 42]", [{ page: 2, text: "Fact" }]),
  ).toBe("Fact [Page 2](#page-2) ");
});

import { retrieve } from "../../lib/document-chat";
import { compactPages } from "../../lib/page-range";
test("search reaches later pages, skips blank pages and keeps the best matches", async () => {
  const cache = new Map([
    [101, "Trees. Trees. Trees."],
    [102, ""],
    [103, "Trees and snow."],
    [104, "snow."],
  ]);
  const pdf = { numPages: 204 } as Parameters<typeof retrieve>[0];
  const result = await retrieve(
    pdf,
    cache,
    "trees snow",
    false,
    false,
    new AbortController().signal,
    { start: 101, end: 104 },
  );
  expect(result.passages[0].page).toBe(103);
  expect(result.passages).toHaveLength(3);
  expect(compactPages(result.coverage.searched)).toBe("101, 103–104");
  expect(result.coverage.skipped).toEqual([102]);
  expect(() => pageNumbers(204, false, { start: 1, end: 101 })).toThrow();
  expect(pageNumbers(204, true, { start: 101, end: 104 })).toEqual(
    pageNumbers(204, true),
  );
});
