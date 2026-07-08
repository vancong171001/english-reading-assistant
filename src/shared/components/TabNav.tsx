import React from "react";
import { Search, List, Layers, BarChart2, Settings } from "lucide-react";
import { Tab } from "../types/tab";
import { useI18n } from "../hooks/useI18n";

interface TabNavProps {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
}

export const TabNav: React.FC<TabNavProps> = ({ activeTab, onChange }) => {
  const { t } = useI18n();

  const tabs: { id: Tab; labelKey: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "lookup", labelKey: "lookupWord", icon: Search },
    { id: "vocabulary", labelKey: "wordList", icon: List },
    { id: "flashcards", labelKey: "flashcard", icon: Layers },
    { id: "stats", labelKey: "statistics", icon: BarChart2 },
    { id: "settings", labelKey: "settings", icon: Settings },
  ];

  return (
    <nav className="flex justify-around border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text2)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex flex-col items-center gap-1 py-2 px-1 text-xs cursor-pointer border-b-2 transition-all duration-200 flex-1 ${
              isActive
                ? "border-[var(--accent)] text-[var(--accent)] font-semibold"
                : "border-transparent text-[var(--text2)] hover:text-[var(--text)]"
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? "scale-110" : ""}`} />
            <span>{t(tab.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
};
