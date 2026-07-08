import React from "react";
import { UserSettings } from "../types";

export interface SettingsPanelProps {
  settings: UserSettings;
  onUpdate: (updates: Partial<UserSettings>) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdate,
}) => {
  // TODO: Implement settings configuration panel UI
  return (
    <div>
      <h3>Settings</h3>
      <div>
        <label>
          Target Language:
          <input
            type="text"
            value={settings.targetLanguage}
            onChange={(e) => onUpdate({ targetLanguage: e.target.value })}
          />
        </label>
      </div>
      <div>
        <label>
          AI API Key:
          <input
            type="password"
            value={settings.aiApiKey || ""}
            onChange={(e) => onUpdate({ aiApiKey: e.target.value || null })}
          />
        </label>
      </div>
      <div>
        <label>
          <input
            type="checkbox"
            checked={settings.showPhonetic}
            onChange={(e) => onUpdate({ showPhonetic: e.target.checked })}
          />
          Show Phonetic Pronunciation
        </label>
      </div>
    </div>
  );
};
