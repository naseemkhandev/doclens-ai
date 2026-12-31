import { expect, test } from "vitest";
import pdfjs from "pdfjs-dist/package.json";
import viewer from "react-pdf/package.json";

test("the PDF worker version matches React PDF's renderer", () => {
  expect(pdfjs.version).toBe(viewer.dependencies["pdfjs-dist"]);
});
