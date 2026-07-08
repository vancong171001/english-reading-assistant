import { Result } from "../../../shared/types";
import { DailyRecord, StreakState } from "../types";

// TODO: Implement daily activity aggregation and streak updates logic

export class StatsService {
  async getStreak(): Promise<Result<StreakState>> {
    // TODO: fetch streak state
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }

  async getDailyRecords(): Promise<Result<DailyRecord[]>> {
    // TODO: fetch and compute daily statistics
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }

  async recordWordSaved(domain: string): Promise<Result<void>> {
    // TODO: update stats:daily and check streak
    void domain;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }

  async recordWordsReviewed(count: number): Promise<Result<void>> {
    // TODO: update reviewed count in daily stats
    void count;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }
}
export const statsService = new StatsService();
