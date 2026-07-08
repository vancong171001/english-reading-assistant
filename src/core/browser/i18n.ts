import * as storage from "./storage";

export type Language = "en" | "vi";

export async function getLanguage(): Promise<Language> {
  try {
    const settings = await storage.get<any>(storage.STORAGE_KEYS.SETTINGS);
    if (settings && (settings.targetLanguage === "en" || settings.targetLanguage === "vi")) {
      return settings.targetLanguage as Language;
    }
  } catch (error) {
    console.error("Failed to read language settings:", error);
  }

  // Fallback to UI language
  const uiLang = typeof chrome !== "undefined" && chrome.i18n ? chrome.i18n.getUILanguage() : "en";
  return uiLang.toLowerCase().startsWith("vi") ? "vi" : "en";
}

export async function setLanguage(lang: Language): Promise<void> {
  try {
    const settings = (await storage.get<any>(storage.STORAGE_KEYS.SETTINGS)) || {};
    await storage.set(storage.STORAGE_KEYS.SETTINGS, {
      ...settings,
      targetLanguage: lang,
    });
  } catch (error) {
    console.error("Failed to write language settings:", error);
  }
}
