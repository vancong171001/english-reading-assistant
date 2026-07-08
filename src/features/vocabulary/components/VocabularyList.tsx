import React from "react";
import { VocabularyEntry } from "../types";

export interface VocabularyListProps {
  entries: VocabularyEntry[];
  onDelete: (id: string) => void;
}

export const VocabularyList: React.FC<VocabularyListProps> = ({
  entries,
  onDelete,
}) => {
  // TODO: Implement vocabulary manager list panel UI
  return (
    <div>
      <h3>Vocabulary Bank</h3>
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>
            <div>
              <strong>{entry.word}</strong>: {entry.translation}
            </div>
            <button onClick={() => onDelete(entry.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};
