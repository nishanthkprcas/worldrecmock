import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';
import { saveOfflineWasteRecord } from '../db/offlineWaste';
import {
  createWasteRecord,
  WASTE_REASONS,
  WASTE_UNITS,
  WasteReasonKey,
  WasteUnit,
} from '../services/waste';
import { colors, radii, spacing, typography } from '../theme/tokens';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function WasteEntryScreen() {
  const { token } = useAuth();
  const [dishId, setDishId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<WasteUnit>('kg');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState<WasteReasonKey>('overproduction');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSave = async () => {
    setError(null);
    setSuccess(null);

    if (!dishId.trim()) {
      setError('Please enter a dish ID or name.');
      return;
    }
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError('Quantity must be greater than 0.');
      return;
    }
    if (!DATE_REGEX.test(date.trim())) {
      setError('Date must be in YYYY-MM-DD format.');
      return;
    }
    if (!token) {
      setError('Please sign in to save waste entries.');
      return;
    }

    setLoading(true);
    const payload = {
      dish_id: dishId.trim(),
      quantity: qty,
      unit,
      reason,
      logged_at: `${date.trim()}T12:00:00Z`,
    };

    try {
      await createWasteRecord(token, payload);
      setSuccess(`Saved ${qty} ${unit} (${reason}) on ${date}.`);
      setDishId('');
      setQuantity('');
    } catch {
      await saveOfflineWasteRecord({ ...payload, sync_status: 'pending' });
      setSuccess(`Saved offline (Pending Sync): ${qty} ${unit} (${reason}) on ${date}.`);
      setDishId('');
      setQuantity('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer title="Waste Entry" subtitle="Log food waste during your shift">
      {error ? <Text style={styles.errorBanner}>{error}</Text> : null}
      {success ? <Text style={styles.successBanner}>{success}</Text> : null}

      <Card title="New Waste Record">
        <Input
          label="Dish"
          placeholder="Dish ID"
          value={dishId}
          onChangeText={setDishId}
        />
        <Input
          label="Quantity"
          placeholder="e.g. 1.5"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Unit</Text>
        <View style={styles.chipRow}>
          {WASTE_UNITS.map((u) => (
            <Pressable
              key={u}
              style={[styles.chip, unit === u && styles.chipActive]}
              onPress={() => setUnit(u)}
            >
              <Text style={[styles.chipText, unit === u && styles.chipTextActive]}>
                {u}
              </Text>
            </Pressable>
          ))}
        </View>

        <Input
          label="Date (YYYY-MM-DD)"
          placeholder="2026-12-31"
          value={date}
          onChangeText={setDate}
        />

        <Text style={styles.label}>Reason</Text>
        <View style={styles.chipRow}>
          {WASTE_REASONS.map((r) => (
            <Pressable
              key={r.key}
              style={[styles.chip, reason === r.key && styles.chipActive]}
              onPress={() => setReason(r.key)}
            >
              <Text
                style={[styles.chipText, reason === r.key && styles.chipTextActive]}
              >
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Button title="Save Waste Log" onPress={handleSave} loading={loading} />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.primaryText,
  },
  errorBanner: {
    backgroundColor: colors.dangerBg,
    color: colors.dangerText,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    fontSize: 13,
  },
  successBanner: {
    backgroundColor: colors.successBg,
    color: colors.successText,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    fontSize: 13,
  },
});
