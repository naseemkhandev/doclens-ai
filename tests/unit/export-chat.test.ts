import { expect, test } from "vitest";
import { exportChat } from "../../lib/export-chat";
const entry = {
  name: "Guide.pdf",
  history: [
    { question: "Search", passages: [{ page: 2, text: "Local result" }] },
    {
      question: "Summarize",
      provider: "AI",
      answer: "Summary [p. 3]",
      passages: [{ page: 3, text: "Optional excerpt" }],
    },
  ],
};
test("export keeps local results and citations and requires opt-in for extra AI text", () => {
  for (const format of ["txt", "json"] as const) {
    const content = exportChat(entry, format, false);
    expect(content).toContain("Local result");
    expect(content).toContain("Summary [p. 3]");
    expect(content).not.toContain("Optional excerpt");
    expect(exportChat(entry, format, true)).toContain("Optional excerpt");
  }
  expect(JSON.parse(exportChat(entry, "json", false)).turns[1].pages).toEqual([
    3,
  ]);
});
