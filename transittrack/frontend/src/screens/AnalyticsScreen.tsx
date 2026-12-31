import React, { useEffect, useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { BarChart } from '../components/BarChart';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';
import { Dish, fetchDishes } from '../services/dishes';
import { fetchWasteRecords, WasteRecord } from '../services/waste';
import { colors, spacing, typography } from '../theme/tokens';
import { buildWasteCsv } from '../utils/csvExport';
import {
  calculateMonthlyBreakdown,
  calculateReasonBreakdown,
  calculateTopDishes,
  calculateWeeklyBreakdown,
} from '../utils/wasteAnalytics';

export function AnalyticsScreen() {
  const { token } = useAuth();
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [reasonFilter, setReasonFilter] = useState('');
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [records, setRecords] = useState<WasteRecord[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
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
      setError(err instanceof Error ? err.message : 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const dishNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of dishes) map.set(d.id, d.name);
    return map;
  }, [dishes]);

  const filteredRecords = useMemo(() => {
    const q = reasonFilter.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => r.reason.toLowerCase().includes(q));
  }, [records, reasonFilter]);

  const summary = useMemo(
    () =>
      period === 'weekly'
        ? calculateWeeklyBreakdown(filteredRecords)
        : calculateMonthlyBreakdown(filteredRecords),
    [filteredRecords, period],
  );

  const trendItems = useMemo(
    () =>
      summary.daily
        .filter((d) => d.recordCount > 0)
        .map((d) => ({ label: d.date, value: d.totalsByUnit.kg })),
    [summary],
  );

  const reasonItems = useMemo(() => calculateReasonBreakdown(filteredRecords), [filteredRecords]);
  const topDishItems = useMemo(
    () => calculateTopDishes(filteredRecords, dishNameMap),
    [filteredRecords, dishNameMap],
  );

  const handleExportCsv = async () => {
    const inPeriod = filteredRecords.filter((r) => {
      const day = r.logged_at.slice(0, 10);
      return day >= summary.startDate && day <= summary.endDate;
    });
    const csv = buildWasteCsv(inPeriod, dishNameMap);
    await Share.share({
      title: `TransitTrack_${period}_report.csv`,
      message: csv,
    });
    setExportStatus(`Exported ${inPeriod.length} record(s) to CSV.`);
  };

  return (
    <ScreenContainer
      title="Analytics"
      subtitle={`${period === 'weekly' ? 'Weekly' : 'Monthly'}: ${summary.startDate} to ${summary.endDate}`}
    >
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.toggleRow}>
        <Button
          title="Weekly (7d)"
          variant={period === 'weekly' ? 'primary' : 'secondary'}
          onPress={() => setPeriod('weekly')}
        />
        <Button
          title="Monthly (30d)"
          variant={period === 'monthly' ? 'primary' : 'secondary'}
          onPress={() => setPeriod('monthly')}
        />
        <Button title="Refresh" variant="secondary" onPress={loadData} loading={loading} />
        <Button title="Export CSV" variant="secondary" onPress={handleExportCsv} />
      </View>

      {exportStatus ? <Text style={styles.text}>{exportStatus}</Text> : null}

      <Input
        label="Filter by Reason"
        placeholder="e.g. spoilage, overproduction"
        value={reasonFilter}
        onChangeText={setReasonFilter}
      />

      <Card title="Waste Summary">
        <Text style={styles.text}>Records: {summary.totalRecords}</Text>
        <Text style={styles.text}>
          Weight: {summary.totalsByUnit.kg} kg • Volume: {summary.totalsByUnit.l} l
        </Text>
      </Card>

      <Card title="Waste Trends (kg)">
        <BarChart items={trendItems} emptyMessage="No waste recorded in this period." />
      </Card>

      <Card title="Waste by Reason">
        <BarChart items={reasonItems} emptyMessage="No reason data available." />
      </Card>

      <Card title="Most-Wasted Dishes">
        <BarChart items={topDishItems} emptyMessage="No dish waste data available." />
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
  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  text: {
    ...typography.body,
    marginBottom: spacing.xs,
  },
});
