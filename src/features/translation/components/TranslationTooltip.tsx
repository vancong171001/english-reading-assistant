import React from "react";
import { TranslationData } from "../types";

export interface TranslationTooltipProps {
  data: TranslationData;
  onSave: () => void;
  onDismiss: () => void;
}

export const TranslationTooltip: React.FC<TranslationTooltipProps> = ({
  data,
  onSave,
  onDismiss,
}) => {
  // TODO: Implement instant word translation overlay UI (< 300ms SLA)
  return (
    <div>
      <div>
        <strong>{data.word}</strong>
        {data.ipa && <span> {data.ipa}</span>}
      </div>
      <div>{data.translation}</div>
      {data.exampleSentence && <blockquote>{data.exampleSentence}</blockquote>}
      <button onClick={onSave}>Save</button>
      <button onClick={onDismiss}>Dismiss</button>
    </div>
  );
};
