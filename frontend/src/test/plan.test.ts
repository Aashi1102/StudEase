import { describe, expect, it } from 'vitest';
import { academicDepartment } from './fixtures';
import { loadPlan, removePlanItem, savePlanItem, clearPlan, attachRequestId } from '../lib/plan';

describe('My plan storage', () => {
  it('saves only non-sensitive routing information', () => {
    savePlanItem(academicDepartment, 'Academic pressure');
    const items = loadPlan();

    expect(items).toHaveLength(1);
    expect(items[0].departmentName).toBe('Academic Counselling');
    const raw = window.localStorage.getItem('studease.plan.v1') ?? '';
    expect(raw).not.toMatch(/assignment|sleep|trackingCode|concernText/i);
  });

  it('does not duplicate the same department and request', () => {
    savePlanItem(academicDepartment, 'Academic pressure');
    savePlanItem(academicDepartment, 'Academic pressure');
    expect(loadPlan()).toHaveLength(1);
  });

  it('can attach a request id and remove an item', () => {
    savePlanItem(academicDepartment, 'Academic pressure');
    attachRequestId(academicDepartment.id, 'CC-4821');
    const items = loadPlan();
    expect(items[0].requestId).toBe('CC-4821');
    removePlanItem(items[0].id);
    expect(loadPlan()).toHaveLength(0);
    expect(clearPlan()).toEqual([]);
  });

  it('survives corrupted storage', () => {
    window.localStorage.setItem('studease.plan.v1', 'not json');
    expect(loadPlan()).toEqual([]);
  });
});
