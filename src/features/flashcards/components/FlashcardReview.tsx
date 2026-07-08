import React from "react";
import { VocabularyEntry } from "../../vocabulary";

export interface FlashcardReviewProps {
  card: VocabularyEntry;
  isFlipped: boolean;
  onFlip: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export const FlashcardReview: React.FC<FlashcardReviewProps> = ({
  card,
  isFlipped,
  onFlip,
  onNext,
  onPrev,
}) => {
  // TODO: Implement Flashcard review mode card panel UI
  return (
    <div>
      <div>
        {!isFlipped ? (
          <div>
            <h4>Front</h4>
            <h2>{card.word}</h2>
          </div>
        ) : (
          <div>
            <h4>Back</h4>
            <h2>{card.translation}</h2>
            <p>{card.exampleSentence}</p>
          </div>
        )}
      </div>
      <button onClick={onFlip}>Flip</button>
      <button onClick={onPrev}>Previous</button>
      <button onClick={onNext}>Next</button>
    </div>
  );
};
