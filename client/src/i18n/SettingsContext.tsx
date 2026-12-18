import { createContext, useEffect, useState, type ReactNode } from 'react';
import { translations, type Language, type Translations } from './translations';

export type Theme = 'light' | 'dark';

export interface SettingsValue {
  language: Language;
  theme: Theme;
  t: Translations;
  toggleLanguage: () => void;
  toggleTheme: () => void;
}

export const SettingsContext = createContext<SettingsValue | null>(null);

function initialTheme(): Theme {
  const saved = localStorage.getItem('komsolook:theme');
  if (saved === 'light' || saved === 'dark') return saved;
  // first visit: follow the operating system setting
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Holds the chosen language and theme for the whole app (React Context). */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(
    () => (localStorage.getItem('komsolook:language') as Language | null) ?? 'en',
  );
  const [theme, setTheme] = useState<Theme>(initialTheme);

  // save the choices and apply them to the <html> element
  useEffect(() => {
    localStorage.setItem('komsolook:language', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('komsolook:theme', theme);
    document.documentElement.dataset.theme = theme; // CSS uses [data-theme='dark']
  }, [theme]);

  const value: SettingsValue = {
    language,
    theme,
    t: translations[language],
    toggleLanguage: () => setLanguage((current) => (current === 'en' ? 'bs' : 'en')),
    toggleTheme: () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
