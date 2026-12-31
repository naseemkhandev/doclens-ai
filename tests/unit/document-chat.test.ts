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
