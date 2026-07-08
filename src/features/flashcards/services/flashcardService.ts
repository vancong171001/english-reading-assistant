import { Result } from "../../../shared/types";
import { FlashcardSession } from "../types";
import { VocabularyEntry } from "../../vocabulary";

// TODO: Implement flashcard session storage operations here

export class FlashcardService {
  async saveSession(session: FlashcardSession): Promise<Result<void>> {
    // TODO: save to storage
    void session;
    return { success: false, error: "NOT_IMPLEMENTED" };
  }

  async getSession(): Promise<Result<FlashcardSession | null>> {
    // TODO: get from storage
    return { success: false, error: "NOT_IMPLEMENTED" };
  }

  async clearSession(): Promise<Result<void>> {
    // TODO: clear session
    return { success: false, error: "NOT_IMPLEMENTED" };
  }

  shuffleCards(entries: VocabularyEntry[]): VocabularyEntry[] {
    // TODO: Shuffle cards in random order
    return [...entries];
  }
}
export const flashcardService = new FlashcardService();
