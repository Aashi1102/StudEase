import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'studease.calm';

interface PreferencesValue {
  calm: boolean;
  toggleCalm: () => void;
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [calm, setCalm] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.calm = calm ? 'true' : 'false';
    try {
      window.localStorage.setItem(STORAGE_KEY, String(calm));
    } catch {
      // The preference is optional.
    }
  }, [calm]);

  const toggleCalm = useCallback(() => setCalm((value) => !value), []);
  const value = useMemo(() => ({ calm, toggleCalm }), [calm, toggleCalm]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) {
    throw new Error('usePreferences must be used inside PreferencesProvider');
  }
  return value;
}
