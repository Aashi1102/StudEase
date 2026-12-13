import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { PRESENTER_KEY_STORAGE } from '../lib/api';

interface PresenterKeyValue {
  presenterKey: string | null;
  setPresenterKey: (key: string | null) => void;
  active: boolean;
}

const PresenterKeyContext = createContext<PresenterKeyValue | null>(null);

export function PresenterKeyProvider({ children }: { children: ReactNode }) {
  const [presenterKey, setKey] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem(PRESENTER_KEY_STORAGE);
    } catch {
      return null;
    }
  });

  const setPresenterKey = useCallback((key: string | null) => {
    const trimmed = key?.trim() ?? '';
    try {
      if (trimmed) {
        window.sessionStorage.setItem(PRESENTER_KEY_STORAGE, trimmed);
      } else {
        window.sessionStorage.removeItem(PRESENTER_KEY_STORAGE);
      }
    } catch {
      // Session storage can be blocked; the key then lasts for this page only.
    }
    setKey(trimmed || null);
  }, []);

  const value = useMemo(
    () => ({ presenterKey, setPresenterKey, active: Boolean(presenterKey) }),
    [presenterKey, setPresenterKey],
  );

  return <PresenterKeyContext.Provider value={value}>{children}</PresenterKeyContext.Provider>;
}

export function usePresenterKey(): PresenterKeyValue {
  const value = useContext(PresenterKeyContext);
  if (!value) {
    throw new Error('usePresenterKey must be used inside PresenterKeyProvider');
  }
  return value;
}
