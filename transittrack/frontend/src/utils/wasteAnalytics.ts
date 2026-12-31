import { WasteRecord, WasteUnit } from '../services/waste';

export type BaseUnit = 'kg' | 'l' | 'pcs' | 'portions';

export interface DailyBreakdown {
  date: string; // YYYY-MM-DD
  totalsByUnit: Record<BaseUnit, number>;
  recordCount: number;
}

export interface WeeklySummary {
  startDate: string;
  endDate: string;
  totalsByUnit: Record<BaseUnit, number>;
  totalRecords: number;
  daily: DailyBreakdown[];
}

export function normalizeToBaseUnit(
  quantity: number,
  unit: WasteUnit = 'kg',
): { value: number; baseUnit: BaseUnit } {
  switch (unit) {
    case 'g':
      return { value: quantity / 1000, baseUnit: 'kg' };
    case 'ml':
      return { value: quantity / 1000, baseUnit: 'l' };
    case 'kg':
    case 'l':
    case 'pcs':
    case 'portions':
      return { value: quantity, baseUnit: unit };
  }
}

function emptyTotals(): Record<BaseUnit, number> {
  return { kg: 0, l: 0, pcs: 0, portions: 0 };
}

export function calculateWeeklyBreakdown(
  records: WasteRecord[],
  referenceDate: Date = new Date(),
): WeeklySummary {
  const end = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate(),
    ),
  );
  const days: string[] = [];
  const dailyMap = new Map<string, DailyBreakdown>();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push(key);
    dailyMap.set(key, { date: key, totalsByUnit: emptyTotals(), recordCount: 0 });
  }

  const startDate = days[0];
  const endDate = days[days.length - 1];
  const totalsByUnit = emptyTotals();
  let totalRecords = 0;

  for (const rec of records) {
    const day = rec.logged_at.slice(0, 10);
    const bucket = dailyMap.get(day);
    if (!bucket) continue;

    const { value, baseUnit } = normalizeToBaseUnit(rec.quantity, rec.unit ?? 'kg');
    bucket.totalsByUnit[baseUnit] = Number((bucket.totalsByUnit[baseUnit] + value).toFixed(3));
    bucket.recordCount += 1;

    totalsByUnit[baseUnit] = Number((totalsByUnit[baseUnit] + value).toFixed(3));
    totalRecords += 1;
  }

  return {
    startDate,
    endDate,
    totalsByUnit,
    totalRecords,
    daily: days.map((d) => dailyMap.get(d)!),
  };
}

export function calculateMonthlyBreakdown(
  records: WasteRecord[],
  referenceDate: Date = new Date(),
): WeeklySummary {
  const end = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate(),
    ),
  );
  const days: string[] = [];
  const dailyMap = new Map<string, DailyBreakdown>();

  for (let i = 29; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push(key);
    dailyMap.set(key, { date: key, totalsByUnit: emptyTotals(), recordCount: 0 });
  }

  const totalsByUnit = emptyTotals();
  let totalRecords = 0;

  for (const rec of records) {
    const day = rec.logged_at.slice(0, 10);
    const bucket = dailyMap.get(day);
    if (!bucket) continue;

    const { value, baseUnit } = normalizeToBaseUnit(rec.quantity, rec.unit ?? 'kg');
    bucket.totalsByUnit[baseUnit] = Number((bucket.totalsByUnit[baseUnit] + value).toFixed(3));
    bucket.recordCount += 1;
    totalsByUnit[baseUnit] = Number((totalsByUnit[baseUnit] + value).toFixed(3));
    totalRecords += 1;
  }

  return {
    startDate: days[0],
    endDate: days[days.length - 1],
    totalsByUnit,
    totalRecords,
    daily: days.map((d) => dailyMap.get(d)!),
  };
}

export function calculateReasonBreakdown(records: WasteRecord[]): { label: string; value: number }[] {
  const map = new Map<string, number>();
  for (const rec of records) {
    const { value } = normalizeToBaseUnit(rec.quantity, rec.unit ?? 'kg');
    map.set(rec.reason, Number(((map.get(rec.reason) ?? 0) + value).toFixed(3)));
  }
  return Array.from(map.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

export function calculateTopDishes(
  records: WasteRecord[],
  dishNameMap: Map<string, string>,
): { label: string; value: number }[] {
  const map = new Map<string, number>();
  for (const rec of records) {
    const { value } = normalizeToBaseUnit(rec.quantity, rec.unit ?? 'kg');
    map.set(rec.dish_id, Number(((map.get(rec.dish_id) ?? 0) + value).toFixed(3)));
  }
  return Array.from(map.entries())
    .map(([id, value]) => ({ label: dishNameMap.get(id) ?? id, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}
