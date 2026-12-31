import * as SQLite from 'expo-sqlite';
import { WasteReasonKey, WasteRecord, WasteUnit } from '../services/waste';

export interface OfflineWasteRecord extends WasteRecord {
  sync_status: 'pending' | 'synced';
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('transittrack.db');
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS local_waste_records (
          id TEXT PRIMARY KEY NOT NULL,
          dish_id TEXT NOT NULL,
          quantity REAL NOT NULL,
          unit TEXT NOT NULL,
          reason TEXT NOT NULL,
          logged_at TEXT NOT NULL,
          notes TEXT,
          sync_status TEXT NOT NULL DEFAULT 'pending'
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function saveOfflineWasteRecord(payload: {
  id?: string;
  dish_id: string;
  quantity: number;
  unit: WasteUnit;
  reason: WasteReasonKey;
  logged_at: string;
  notes?: string;
  sync_status?: 'pending' | 'synced';
}): Promise<OfflineWasteRecord> {
  const db = await getDb();
  const id = payload.id ?? `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const sync_status = payload.sync_status ?? 'pending';

  await db.runAsync(
    `INSERT OR REPLACE INTO local_waste_records
     (id, dish_id, quantity, unit, reason, logged_at, notes, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      payload.dish_id,
      payload.quantity,
      payload.unit,
      payload.reason,
      payload.logged_at,
      payload.notes ?? null,
      sync_status,
    ],
  );

  return {
    id,
    dish_id: payload.dish_id,
    quantity: payload.quantity,
    unit: payload.unit,
    reason: payload.reason,
    logged_at: payload.logged_at,
    notes: payload.notes ?? null,
    sync_status,
  };
}

export async function getOfflineWasteRecords(): Promise<OfflineWasteRecord[]> {
  const db = await getDb();
  return db.getAllAsync<OfflineWasteRecord>(
    'SELECT * FROM local_waste_records ORDER BY logged_at DESC',
  );
}

export async function getPendingWasteRecords(): Promise<OfflineWasteRecord[]> {
  const db = await getDb();
  return db.getAllAsync<OfflineWasteRecord>(
    "SELECT * FROM local_waste_records WHERE sync_status = 'pending' ORDER BY logged_at ASC",
  );
}

export async function markWasteRecordSynced(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "UPDATE local_waste_records SET sync_status = 'synced' WHERE id = ?",
    [id],
  );
}
