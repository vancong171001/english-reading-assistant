import { Result } from "../../../shared/types";
import { VocabularyEntry } from "../types";

// TODO: Implement vocabulary storage operations and dedup logic here
// (Wraps core/browser/storage calls)

export class VocabService {
  async save(
    entry: Omit<VocabularyEntry, "id" | "savedAt" | "reviewCount" | "lastReviewedAt">
  ): Promise<Result<VocabularyEntry>> {
    // TODO: implement dedup and storage write
    void entry;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }

  async delete(id: string): Promise<Result<void>> {
    // TODO: implement delete from storage
    void id;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }

  async getEntries(): Promise<Result<VocabularyEntry[]>> {
    // TODO: implement get paginated list
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }
}
export const vocabService = new VocabService();
