import { createContext, useContext } from 'react';
import type { Language, Translations } from './translations';

export type Theme = 'light' | 'dark';

export interface SettingsValue {
  language: Language;
  theme: Theme;
  t: Translations;
  toggleLanguage: () => void;
  toggleTheme: () => void;
}

export const SettingsContext = createContext<SettingsValue | null>(null);

/** Access the current language texts (`t`), theme and the toggle functions. */
export function useSettings() {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error('useSettings must be used inside <SettingsProvider>');
  return settings;
}
