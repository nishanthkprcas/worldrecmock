import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme/tokens';

interface BarItem {
  label: string;
  value: number;
}

interface BarChartProps {
  items: BarItem[];
  emptyMessage?: string;
}

export function BarChart({
  items,
  emptyMessage = 'No data available.',
}: BarChartProps) {
  if (items.length === 0 || items.every((i) => i.value === 0)) {
    return <Text style={styles.empty}>{emptyMessage}</Text>;
  }

  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <View style={styles.container}>
      {items.map((item) => {
        const widthPct = Math.max((item.value / max) * 100, item.value > 0 ? 4 : 0);
        return (
          <View key={item.label} style={styles.row}>
            <View style={styles.labelRow}>
              <Text style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${widthPct}%` }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  empty: {
    ...typography.caption,
  },
  row: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    ...typography.caption,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  value: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  track: {
    height: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
  },
});
