import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';
import { Dish, fetchDishes } from '../services/dishes';
import { fetchWasteRecords, WasteRecord } from '../services/waste';
import { colors, spacing, typography } from '../theme/tokens';
import { calculateWeeklyBreakdown, normalizeToBaseUnit } from '../utils/wasteAnalytics';

export function DashboardScreen() {
  const { user, token } = useAuth();
  const [records, setRecords] = useState<WasteRecord[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [wasteData, dishData] = await Promise.all([
        fetchWasteRecords(token),
        fetchDishes(token).catch(() => [] as Dish[]),
      ]);
      setRecords(wasteData);
      setDishes(dishData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  const dishNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of dishes) {
      map.set(d.id, d.name);
    }
    return map;
  }, [dishes]);

  const totalKg = useMemo(() => {
    return records.reduce((sum, rec) => {
      const { value, baseUnit } = normalizeToBaseUnit(rec.quantity, rec.unit ?? 'kg');
      return baseUnit === 'kg' ? Number((sum + value).toFixed(3)) : sum;
    }, 0);
  }, [records]);

  const weekly = useMemo(() => calculateWeeklyBreakdown(records), [records]);

  const topDishes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const rec of records) {
      const { value } = normalizeToBaseUnit(rec.quantity, rec.unit ?? 'kg');
      counts.set(rec.dish_id, Number(((counts.get(rec.dish_id) ?? 0) + value).toFixed(3)));
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [records]);

  const recentEntries = useMemo(() => records.slice(0, 5), [records]);

  return (
    <ScreenContainer
      title="Dashboard"
      subtitle={`Welcome back, ${user?.full_name || user?.email || 'Team'}`}
    >
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Card title="Waste Summary">
        <Text style={styles.text}>Total Waste: {totalKg} kg ({records.length} records)</Text>
        <Text style={styles.text}>
          Weekly Waste: {weekly.totalsByUnit.kg} kg ({weekly.totalRecords} records)
        </Text>
        <View style={styles.refresh}>
          <Button title="Refresh" variant="secondary" onPress={loadDashboard} loading={loading} />
        </View>
      </Card>

      <Card title="Most-Wasted Dishes">
        {topDishes.length === 0 ? (
          <Text style={styles.muted}>No waste data recorded yet.</Text>
        ) : (
          topDishes.map(([dishId, total]) => (
            <Text key={dishId} style={styles.text}>
              • {dishNameMap.get(dishId) ?? dishId}: {total}
            </Text>
          ))
        )}
      </Card>

      <Card title="Recent Entries">
        {recentEntries.length === 0 ? (
          <Text style={styles.muted}>No recent entries.</Text>
        ) : (
          recentEntries.map((rec) => (
            <View key={rec.id} style={styles.row}>
              <Text style={styles.text}>
                {dishNameMap.get(rec.dish_id) ?? rec.dish_id} — {rec.quantity} ({rec.reason})
              </Text>
              <Text style={styles.muted}>
                {new Date(rec.logged_at).toLocaleString()}
              </Text>
            </View>
          ))
        )}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.dangerText,
    backgroundColor: colors.dangerBg,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
    fontSize: 13,
  },
  text: {
    ...typography.body,
    marginBottom: spacing.xs,
  },
  muted: {
    ...typography.caption,
  },
  refresh: {
    marginTop: spacing.sm,
  },
  row: {
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
