import { Language } from "../../core/browser/i18n";
import enMessages from "../../../public/_locales/en/messages.json";
import viMessages from "../../../public/_locales/vi/messages.json";

type LocaleMessages = typeof enMessages;

const messages: Record<Language, LocaleMessages> = {
  en: enMessages,
  vi: viMessages,
};

export function createT(lang: Language) {
  return (key: string): string => {
    const langMessages = messages[lang] as Record<string, { message: string } | undefined>;
    const entry = langMessages[key];
    if (entry && entry.message) {
      return entry.message;
    }
    return key;
  };
}
