import { DateString } from "../../shared/types";

export interface DailyRecord {
  date: DateString;
  wordsSaved: number;
  wordsReviewed: number;
  sourceDomains: Record<string, number>; // domain name -> count of saves
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: DateString | null;
}
