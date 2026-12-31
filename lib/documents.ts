import type { CloudSave } from "./cloud-save";
import type { PageRange } from "./page-range";
import { create } from "zustand";

export type Result = {
  provider?: string;
  model?: string;
  summary?: boolean;
  partial?: boolean;
  answer?: string;
  truncated?: boolean;
  coverage?: { searched: number[]; skipped: number[] };
  question: string;
  passages: { text: string; page: number }[];
};
export type Entry = {
  name: string;
  file: File | string;
  page: number;
  range?: PageRange;
  history: Result[];
  cloud?: CloudSave;
};
const sample: Entry = {
  name: "Alpine meadows.pdf",
  file: "/alpine-meadows.pdf",
  page: 1,
  history: [],
};
export const useDocuments = create<{
  entries: Entry[];
  revision: number;
  clear: (all: boolean) => void;
  active: number;
  select: (source: File | "sample" | number) => void;
  update: (entry: Entry, patch: Partial<Entry>) => void;
}>((set) => ({
  entries: [sample],
  revision: 0,
  clear: (all) =>
    set((state) => ({
      revision: state.revision + 1,
      active: all ? 0 : state.active,
      entries: all
        ? [sample]
        : state.entries.map((entry) => ({ ...entry, history: [] })),
    })),
  active: 0,
  select: (source) =>
    set((state) =>
      typeof source === "number" || source === "sample"
        ? { active: source === "sample" ? 0 : source }
        : {
            entries: [
              ...state.entries,
              { name: source.name, file: source, page: 1, history: [] },
            ],
            active: state.entries.length,
          },
    ),
  update: (entry, patch) =>
    set((state) => ({
      entries: state.entries.map((item) =>
        item.file === entry.file ? { ...item, ...patch } : item,
      ),
    })),
}));
