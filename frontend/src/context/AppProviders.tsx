import type { ReactNode } from 'react';
import { JourneyProvider } from './JourneyContext';
import { PreferencesProvider } from './PreferencesContext';
import { PresenterKeyProvider } from './PresenterKeyContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PreferencesProvider>
      <PresenterKeyProvider>
        <JourneyProvider>{children}</JourneyProvider>
      </PresenterKeyProvider>
    </PreferencesProvider>
  );
}
