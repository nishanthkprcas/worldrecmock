import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';

export function HistoryScreen() {
  return (
    <ScreenContainer title="History" subtitle="Recent waste logs">
      <Card title="Shift Logs">
        <Text style={styles.muted}>
          No synced waste records yet. Entries logged in Waste Entry will appear here.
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
