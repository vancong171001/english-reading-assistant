import React from "react";
import { BookOpen, Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { useI18n } from "../hooks/useI18n";

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage } = useI18n();

  return (
    <header className="flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--accent)] text-white">
          <BookOpen className="w-5 h-5" />
        </div>
        <span className="font-bold text-lg tracking-tight">Reading Assistant</span>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleLanguage}
          className="px-2 py-1 rounded text-xs font-semibold uppercase tracking-wider bg-[var(--accent-bg)] text-[var(--accent)] cursor-pointer hover:opacity-80 transition"
        >
          {language}
        </button>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface3)] text-[var(--text2)] hover:text-[var(--text)] cursor-pointer transition"
          aria-label="Toggle theme"
        >
          {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
