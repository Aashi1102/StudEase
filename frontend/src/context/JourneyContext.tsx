import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { TriageRequest, TriageResponse } from '../types/api';

interface JourneyValue {
  checkIn: TriageRequest | null;
  result: TriageResponse | null;
  selectedDepartmentId: number | null;
  setResult: (checkIn: TriageRequest, result: TriageResponse) => void;
  selectDepartment: (departmentId: number | null) => void;
  clear: () => void;
}

const JourneyContext = createContext<JourneyValue | null>(null);

/**
 * The check-in text stays in memory for this visit only. Nothing sensitive is
 * written to localStorage.
 */
export function JourneyProvider({ children }: { children: ReactNode }) {
  const [checkIn, setCheckIn] = useState<TriageRequest | null>(null);
  const [result, setResultState] = useState<TriageResponse | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);

  const setResult = useCallback((nextCheckIn: TriageRequest, nextResult: TriageResponse) => {
    setCheckIn(nextCheckIn);
    setResultState(nextResult);
    setSelectedDepartmentId(nextResult.routing.recommendations[0]?.department.id ?? null);
  }, []);

  const clear = useCallback(() => {
    setCheckIn(null);
    setResultState(null);
    setSelectedDepartmentId(null);
  }, []);

  const value = useMemo(
    () => ({ checkIn, result, selectedDepartmentId, setResult, selectDepartment: setSelectedDepartmentId, clear }),
    [checkIn, result, selectedDepartmentId, setResult, clear],
  );

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}

export function useJourney(): JourneyValue {
  const value = useContext(JourneyContext);
  if (!value) {
    throw new Error('useJourney must be used inside JourneyProvider');
  }
  return value;
}
