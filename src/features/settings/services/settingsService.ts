import { Result } from "../../../shared/types";
import { UserSettings } from "../types";

// TODO: Implement user settings storage load and save logic

export class SettingsService {
  async getSettings(): Promise<Result<UserSettings>> {
    // TODO: fetch settings and merge with defaults
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }

  async updateSettings(updates: Partial<UserSettings>): Promise<Result<UserSettings>> {
    // TODO: update settings in storage
    void updates;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }
}
export const settingsService = new SettingsService();
