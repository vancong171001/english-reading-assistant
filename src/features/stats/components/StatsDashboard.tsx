import React from "react";
import { DailyRecord, StreakState } from "../types";

export interface StatsDashboardProps {
  streak: StreakState;
  dailyRecords: DailyRecord[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  streak,
  dailyRecords,
}) => {
  // TODO: Implement daily stats learning dashboard UI
  return (
    <div>
      <h3>Daily Learning Stats</h3>
      <div>
        <p>Current Streak: {streak.currentStreak} days</p>
        <p>Longest Streak: {streak.longestStreak} days</p>
      </div>
      <div>
        <h4>Recent Activity</h4>
        {dailyRecords.map((record) => (
          <div key={record.date}>
            <span>{record.date}</span>: {record.wordsSaved} saved, {record.wordsReviewed} reviewed
          </div>
        ))}
      </div>
    </div>
  );
};
