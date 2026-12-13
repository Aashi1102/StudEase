import type { Department } from '../types/api';

/**
 * The local plan keeps routing choices only: no free text, no tracking codes,
 * no name. Anything sensitive stays in memory for the current visit.
 */
export interface PlanItem {
  id: string;
  departmentId: number;
  departmentName: string;
  categoryLabel: string;
  nextStep: string;
  requestId?: string;
  savedAt: string;
}

const STORAGE_KEY = 'studease.plan.v1';
const MAX_ITEMS = 12;

function isPlanItem(value: unknown): value is PlanItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.departmentId === 'number' &&
    typeof item.departmentName === 'string' &&
    typeof item.categoryLabel === 'string' &&
    typeof item.nextStep === 'string' &&
    typeof item.savedAt === 'string'
  );
}

export function loadPlan(): PlanItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isPlanItem).slice(0, MAX_ITEMS) : [];
  } catch {
    return [];
  }
}

function persist(items: PlanItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // Storage can be full or blocked; the plan is a convenience, not a requirement.
  }
}

export function savePlanItem(department: Department, categoryLabel: string, requestId?: string): PlanItem[] {
  const items = loadPlan();
  const existing = items.find(
    (item) => item.departmentId === department.id && item.requestId === requestId,
  );
  if (existing) {
    return items;
  }
  const item: PlanItem = {
    id: `${department.id}-${requestId ?? Date.now()}`,
    departmentId: department.id,
    departmentName: department.name,
    categoryLabel,
    nextStep: department.nextStep,
    requestId,
    savedAt: new Date().toISOString(),
  };
  const next = [item, ...items].slice(0, MAX_ITEMS);
  persist(next);
  return next;
}

export function removePlanItem(id: string): PlanItem[] {
  const next = loadPlan().filter((item) => item.id !== id);
  persist(next);
  return next;
}

export function attachRequestId(departmentId: number, requestId: string): PlanItem[] {
  const items = loadPlan().map((item) =>
    item.departmentId === departmentId && !item.requestId ? { ...item, requestId } : item,
  );
  persist(items);
  return items;
}

export function clearPlan(): PlanItem[] {
  persist([]);
  return [];
}
