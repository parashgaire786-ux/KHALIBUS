import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { APP_CONFIG } from '../config/app.config';
import type { Language, LocalizedText } from '../types/domain';
import { TRANSLATIONS, type TranslationDictionary } from './translations';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDictionary;
  pick: (text: LocalizedText) => string;
}

const STORAGE_KEY = 'khalibus_language';

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') {
      return APP_CONFIG.defaultLanguage;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'ne' || saved === 'en' ? saved : APP_CONFIG.defaultLanguage;
  });

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem(STORAGE_KEY, language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const pick = (text: LocalizedText): string => text[language];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        pick,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
