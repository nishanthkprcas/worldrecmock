import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';

export function SettingsScreen() {
  const { user, logout, loading } = useAuth();

  return (
    <ScreenContainer title="Settings" subtitle="Account & session">
      <Card title="Profile">
        <Text style={styles.text}>Email: {user?.email}</Text>
        <Text style={styles.text}>Role: {user?.role}</Text>
        <Text style={styles.muted}>
          Restaurant: {user?.restaurant_id ?? 'Not assigned'}
        </Text>
      </Card>

      <Pressable
        style={styles.logoutButton}
        onPress={logout}
        disabled={loading}
      >
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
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
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  logoutText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
