import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';
import { getPendingWasteRecords, OfflineWasteRecord } from '../db/offlineWaste';
import { syncPendingWasteRecords } from '../services/sync';
import {
  deleteWasteRecord,
  fetchWasteRecords,
  updateWasteRecord,
  WasteRecord,
} from '../services/waste';
import { colors, radii, spacing, typography } from '../theme/tokens';

export function HistoryScreen() {
  const { token } = useAuth();
  const [records, setRecords] = useState<WasteRecord[]>([]);
  const [pendingRecords, setPendingRecords] = useState<OfflineWasteRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState('');

  const loadRecords = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await syncPendingWasteRecords(token).catch(() => undefined);
      const [remote, pending] = await Promise.all([
        fetchWasteRecords(token).catch(() => [] as WasteRecord[]),
        getPendingWasteRecords().catch(() => [] as OfflineWasteRecord[]),
      ]);
      setRecords(remote);
      setPendingRecords(pending);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [token]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (query) {
        const hay = `${rec.dish_id} ${rec.reason} ${rec.notes ?? ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      const day = rec.logged_at.slice(0, 10);
      if (startDate.trim() && day < startDate.trim()) return false;
      if (endDate.trim() && day > endDate.trim()) return false;
      return true;
    });
  }, [records, search, startDate, endDate]);

  const handleSaveEdit = async (recordId: string) => {
    if (!token) return;
    const qty = Number(editQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError('Quantity must be greater than 0.');
      return;
    }
    setError(null);
    try {
      const updated = await updateWasteRecord(token, recordId, { quantity: qty });
      setRecords((prev) => prev.map((r) => (r.id === recordId ? updated : r)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update record.');
    }
  };

  const confirmDelete = (recordId: string) => {
    Alert.alert(
      'Delete Waste Record',
      'Are you sure you want to delete this waste record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!token) return;
            setError(null);
            try {
              await deleteWasteRecord(token, recordId);
              setRecords((prev) => prev.filter((r) => r.id !== recordId));
            } catch (err) {
              setError(
                err instanceof Error ? err.message : 'Failed to delete record.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer title="History" subtitle="Search and filter waste logs">
      {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

      <Card title="Filters">
        <Input
          label="Search"
          placeholder="Dish, reason, or notes"
          value={search}
          onChangeText={setSearch}
        />
        <Input
          label="From Date (YYYY-MM-DD)"
          placeholder="2026-12-01"
          value={startDate}
          onChangeText={setStartDate}
        />
        <Input
          label="To Date (YYYY-MM-DD)"
          placeholder="2026-12-31"
          value={endDate}
          onChangeText={setEndDate}
        />
        <View style={styles.actions}>
          <Button
            title="Clear Filters"
            variant="secondary"
            onPress={() => {
              setSearch('');
              setStartDate('');
              setEndDate('');
            }}
          />
          <Button
            title="Refresh"
            onPress={loadRecords}
            loading={loading}
          />
        </View>
      </Card>

      <Card title={`Records (${filteredRecords.length})`}>
        {pendingRecords.length > 0 ? (
          <Text style={styles.pendingBanner}>
            {pendingRecords.length} record(s) Pending Sync (saved offline)
          </Text>
        ) : null}
        {filteredRecords.length === 0 && pendingRecords.length === 0 ? (
          <Text style={styles.empty}>No matching waste records found.</Text>
        ) : (
          filteredRecords.map((rec) => (
            <View key={rec.id} style={styles.row}>
              <Text style={styles.title}>
                {rec.dish_id} — {rec.quantity} ({rec.reason})
              </Text>
              <Text style={styles.muted}>
                {new Date(rec.logged_at).toLocaleString()}
              </Text>
              {rec.notes ? <Text style={styles.notes}>{rec.notes}</Text> : null}

              {editingId === rec.id ? (
                <View style={styles.editBox}>
                  <Input
                    label="New Quantity"
                    value={editQty}
                    onChangeText={setEditQty}
                    keyboardType="decimal-pad"
                  />
                  <View style={styles.actions}>
                    <Button title="Save" onPress={() => handleSaveEdit(rec.id)} />
                    <Button
                      title="Cancel"
                      variant="secondary"
                      onPress={() => setEditingId(null)}
                    />
                  </View>
                </View>
              ) : (
                <View style={styles.actions}>
                  <Button
                    title="Edit"
                    variant="secondary"
                    onPress={() => {
                      setEditingId(rec.id);
                      setEditQty(String(rec.quantity));
                    }}
                  />
                  <Button
                    title="Delete"
                    variant="danger"
                    onPress={() => confirmDelete(rec.id)}
                  />
                </View>
              )}
            </View>
          ))
        )}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    backgroundColor: colors.dangerBg,
    color: colors.dangerText,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    fontSize: 13,
  },
  pendingBanner: {
    backgroundColor: '#78350f',
    color: '#fde68a',
    padding: spacing.sm,
    borderRadius: radii.sm,
    marginBottom: spacing.sm,
    fontSize: 12,
    fontWeight: '600',
  },
  empty: {
    ...typography.caption,
    marginTop: spacing.sm,
  },
  row: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.body,
    fontWeight: '600',
  },
  muted: {
    ...typography.caption,
    marginBottom: spacing.xs,
  },
  notes: {
    color: colors.textSecondary,
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  editBox: {
    marginTop: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
