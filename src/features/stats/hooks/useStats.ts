import { useState, useEffect } from "react";
import { StreakState, DailyRecord } from "../types";

export function useStats() {
  const [streak, setStreak] = useState<StreakState>({
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: null,
  });
  const [records, setRecords] = useState<DailyRecord[]>([]);

  useEffect(() => {
    // TODO: Fetch streak and stats from statsService
    void setStreak;
    void setRecords;
  }, []);

  return {
    streak,
    records,
  };
}
