import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';

export function DashboardScreen() {
  const { user } = useAuth();

  return (
    <ScreenContainer
      title="Dashboard"
      subtitle={`Welcome back, ${user?.full_name || user?.email || 'Team'}`}
    >
      <Card title="Role & Restaurant">
        <Text style={styles.text}>Role: {user?.role ?? 'staff'}</Text>
        <Text style={styles.muted}>
          Restaurant: {user?.restaurant_id ?? 'Not assigned'}
        </Text>
      </Card>
      <Card title="Today's Overview">
        <Text style={styles.text}>Quickly log food waste or review shift history.</Text>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  text: {
    color: '#f8fafc',
    fontSize: 14,
    marginBottom: 4,
  },
  muted: {
    color: '#94a3b8',
    fontSize: 13,
  },
});
