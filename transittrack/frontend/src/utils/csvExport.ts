import { WasteRecord } from '../services/waste';

function escapeCsv(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildWasteCsv(
  records: WasteRecord[],
  dishNameMap: Map<string, string>,
): string {
  const headers = ['id', 'dish', 'quantity', 'unit', 'reason', 'logged_at', 'notes'];
  const rows = records.map((rec) =>
    [
      escapeCsv(rec.id),
      escapeCsv(dishNameMap.get(rec.dish_id) ?? rec.dish_id),
      escapeCsv(rec.quantity),
      escapeCsv(rec.unit ?? 'kg'),
      escapeCsv(rec.reason),
      escapeCsv(rec.logged_at),
      escapeCsv(rec.notes ?? ''),
    ].join(','),
  );

  return [headers.join(','), ...rows].join('\n');
}
