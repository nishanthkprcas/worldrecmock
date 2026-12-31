import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';
import { getPendingWasteRecords } from '../db/offlineWaste';
import { apiRequest } from '../services/api';
import { syncPendingWasteRecords } from '../services/sync';
import { colors, radii, spacing, typography } from '../theme/tokens';
import { canCreateRestaurant, canManageMembers } from '../utils/permissions';

interface RestaurantInfo {
  id: string;
  name: string;
  location?: string | null;
  timezone: string;
  currency: string;
}

export function SettingsScreen() {
  const { user, token, logout, loading } = useAuth();
  const [restaurant, setRestaurant] = useState<RestaurantInfo | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadSettingsData = async () => {
    const pending = await getPendingWasteRecords().catch(() => []);
    setPendingCount(pending.length);

    if (token && user?.restaurant_id) {
      const res = await apiRequest<RestaurantInfo>('/api/v1/restaurants/me', {}, token).catch(
        () => null,
      );
      if (res?.data) setRestaurant(res.data);
    }
  };

  useEffect(() => {
    loadSettingsData();
  }, [token, user?.restaurant_id]);

  const handleSyncNow = async () => {
    if (!token) return;
    setSyncing(true);
    setNotice(null);
    try {
      const { syncedCount, failedCount } = await syncPendingWasteRecords(token);
      await loadSettingsData();
      setNotice(
        `Sync complete: ${syncedCount} synced, ${failedCount} failed.`,
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScreenContainer title="Settings" subtitle="Profile, restaurant, and sync">
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <Card title="Profile & Role">
        <Text style={styles.text}>Name: {user?.full_name || 'Not set'}</Text>
        <Text style={styles.text}>Email: {user?.email}</Text>
        <Text style={styles.text}>Role: {user?.role}</Text>
        <Text style={styles.muted}>
          Permissions:{' '}
          {canCreateRestaurant(user)
            ? 'Full Owner Access'
            : canManageMembers(user)
              ? 'Manager Operations & Analytics'
              : 'Staff Waste Logging'}
        </Text>
      </Card>

      <Card title="Restaurant Information">
        {restaurant ? (
          <>
            <Text style={styles.text}>Name: {restaurant.name}</Text>
            <Text style={styles.muted}>
              Location: {restaurant.location || 'Not set'} • {restaurant.timezone} ({restaurant.currency})
            </Text>
          </>
        ) : (
          <Text style={styles.muted}>
            Restaurant ID: {user?.restaurant_id ?? 'Not assigned'}
          </Text>
        )}
      </Card>

      <Card title="Offline Synchronization">
        <Text style={styles.text}>Pending records: {pendingCount}</Text>
        <View style={styles.action}>
          <Button
            title="Sync Now"
            variant="secondary"
            onPress={handleSyncNow}
            loading={syncing}
          />
        </View>
      </Card>

      <Button
        title="Sign Out"
        variant="danger"
        onPress={confirmLogout}
        loading={loading}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  notice: {
    backgroundColor: colors.successBg,
    color: colors.successText,
    padding: spacing.md,
    borderRadius: radii.md,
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
  action: {
    marginTop: spacing.sm,
  },
});
