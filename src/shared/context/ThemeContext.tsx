import React, { createContext, useContext, useState, useEffect } from "react";
import * as storage from "../../core/browser/storage";

export type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const initTheme = async () => {
      try {
        const settings = await storage.get<any>(storage.STORAGE_KEYS.SETTINGS);
        if (settings && (settings.theme === "light" || settings.theme === "dark")) {
          setTheme(settings.theme as Theme);
        } else {
          const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
          setTheme(systemPrefersDark ? "dark" : "light");
        }
      } catch (error) {
        console.error("Failed to load theme preference from storage:", error);
      }
    };
    initTheme();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = async () => {
    const newTheme: Theme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    try {
      const settings = (await storage.get<any>(storage.STORAGE_KEYS.SETTINGS)) || {};
      await storage.set(storage.STORAGE_KEYS.SETTINGS, {
        ...settings,
        theme: newTheme,
      });
    } catch (error) {
      console.error("Failed to save theme preference to storage:", error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
