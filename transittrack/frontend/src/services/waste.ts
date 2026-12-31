import { apiRequest } from './api';

export const WASTE_REASONS = [
  { key: 'overproduction', label: 'Overproduction' },
  { key: 'customer_leftovers', label: 'Customer Leftovers' },
  { key: 'spoilage', label: 'Spoilage' },
  { key: 'expired_food', label: 'Expired Food' },
  { key: 'preparation_error', label: 'Preparation Error' },
  { key: 'order_cancellation', label: 'Order Cancellation' },
  { key: 'other', label: 'Other' },
] as const;

export type WasteReasonKey = (typeof WASTE_REASONS)[number]['key'];

export const WASTE_UNITS = ['kg', 'g', 'l', 'ml', 'pcs', 'portions'] as const;
export type WasteUnit = (typeof WASTE_UNITS)[number];

export interface WasteRecord {
  id: string;
  dish_id: string;
  quantity: number;
  unit?: WasteUnit;
  reason: WasteReasonKey;
  logged_at: string;
  notes?: string | null;
}

export async function createWasteRecord(
  token: string,
  payload: {
    dish_id: string;
    quantity: number;
    unit: WasteUnit;
    reason: WasteReasonKey;
    logged_at: string;
    notes?: string;
  },
): Promise<WasteRecord> {
  const res = await apiRequest<WasteRecord>(
    '/api/v1/waste',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
  if (!res.data) throw new Error('Unable to save waste record.');
  return res.data;
}

export async function fetchWasteRecords(token: string): Promise<WasteRecord[]> {
  const res = await apiRequest<WasteRecord[]>('/api/v1/waste', {}, token);
  return res.data ?? [];
}

export async function updateWasteRecord(
  token: string,
  recordId: string,
  payload: { quantity?: number; reason?: WasteReasonKey; notes?: string },
): Promise<WasteRecord> {
  const res = await apiRequest<WasteRecord>(
    `/api/v1/waste/${recordId}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    token,
  );
  if (!res.data) throw new Error('Unable to update waste record.');
  return res.data;
}

export async function deleteWasteRecord(
  token: string,
  recordId: string,
): Promise<void> {
  await apiRequest(`/api/v1/waste/${recordId}`, { method: 'DELETE' }, token);
}
