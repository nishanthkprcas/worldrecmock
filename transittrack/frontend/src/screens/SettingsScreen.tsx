import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';
import { colors, typography } from '../theme/tokens';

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

      <Button
        title="Sign Out"
        variant="danger"
        onPress={logout}
        loading={loading}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  text: {
    ...typography.body,
    marginBottom: 4,
  },
  muted: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
