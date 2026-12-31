import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';

export function AnalyticsScreen() {
  return (
    <ScreenContainer
      title="Analytics"
      subtitle="Waste cost & trend insights (Owner / Manager)"
    >
      <Card title="Cost Impact">
        <Text style={styles.muted}>
          Connect your Supabase backend to view daily/weekly waste cost and top wasted dishes.
        </Text>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  muted: {
    color: '#94a3b8',
    fontSize: 14,
  },
});
