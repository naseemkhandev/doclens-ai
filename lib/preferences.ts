import { create } from "zustand";
import { persist } from "zustand/middleware";

export const usePreferences = create(
  persist(
    () => ({
      zoom: 100,
      enterToSend: true,
    }),
    { name: "doclens.preferences" },
  ),
);
