import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { getLanguage, setLanguage, Language } from "../../core/browser/i18n";
import { createT } from "../i18n/index";

interface I18nContextType {
  t: (key: string) => string;
  language: Language;
  toggleLanguage: () => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const initLanguage = async () => {
      const lang = await getLanguage();
      setLanguageState(lang);
    };
    initLanguage();
  }, []);

  const toggleLanguage = async () => {
    const newLang: Language = language === "en" ? "vi" : "en";
    setLanguageState(newLang);
    await setLanguage(newLang);
  };

  const t = useMemo(() => createT(language), [language]);

  return (
    <I18nContext.Provider value={{ t, language, toggleLanguage }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
};
