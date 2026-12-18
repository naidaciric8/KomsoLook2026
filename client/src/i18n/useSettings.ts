import { useContext } from 'react';
import { SettingsContext } from './SettingsContext';

/** Access the current language texts (`t`), theme and the toggle functions. */
export function useSettings() {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error('useSettings must be used inside <SettingsProvider>');
  return settings;
}
