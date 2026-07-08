import { useState } from "react";
import { VocabularyEntry } from "../types";

export function useVocabList() {
  const [entries, setEntries] = useState<VocabularyEntry[]>([]);

  const deleteEntry = async (id: string) => {
    // TODO: Call vocabService
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const addEntry = async (entry: Omit<VocabularyEntry, "id" | "savedAt">) => {
    // TODO: Call vocabService
    void entry;
  };

  return {
    entries,
    deleteEntry,
    addEntry,
  };
}
