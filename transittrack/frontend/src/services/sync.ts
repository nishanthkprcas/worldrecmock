import { getPendingWasteRecords, markWasteRecordSynced } from '../db/offlineWaste';
import { apiRequest } from './api';

interface SyncResponse {
  synced_ids: string[];
  failed: { id: string; error: string }[];
}

export async function syncPendingWasteRecords(
  token: string,
): Promise<{ syncedCount: number; failedCount: number }> {
  const pending = await getPendingWasteRecords();
  if (pending.length === 0) {
    return { syncedCount: 0, failedCount: 0 };
  }

  const res = await apiRequest<SyncResponse>(
    '/api/v1/waste/sync',
    {
      method: 'POST',
      body: JSON.stringify({
        records: pending.map((r) => ({
          id: r.id,
          dish_id: r.dish_id,
          quantity: r.quantity,
          unit: r.unit ?? 'kg',
          reason: r.reason,
          logged_at: r.logged_at,
          notes: r.notes ?? undefined,
        })),
      }),
    },
    token,
  );

  const syncedIds = res.data?.synced_ids ?? [];
  for (const id of syncedIds) {
    await markWasteRecordSynced(id);
  }

  return {
    syncedCount: syncedIds.length,
    failedCount: res.data?.failed?.length ?? 0,
  };
}
