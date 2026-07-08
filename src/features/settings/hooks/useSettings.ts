import { useState, useEffect } from "react";
import { UserSettings } from "../types";

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>({
    targetLanguage: "vi",
    aiApiKey: null,
    aiApiProvider: "anthropic",
    aiModel: "claude-sonnet-4-20250514",
    showPhonetic: true,
    autoDetectLanguage: true,
  });

  useEffect(() => {
    // TODO: Load settings from settingsService
  }, []);

  const updateSettings = async (updates: Partial<UserSettings>) => {
    // TODO: Call settingsService
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  return {
    settings,
    updateSettings,
  };
}
