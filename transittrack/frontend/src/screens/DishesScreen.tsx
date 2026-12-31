import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAuth } from '../context/AuthContext';
import {
  createDish,
  deleteDish,
  Dish,
  fetchDishes,
  updateDish,
} from '../services/dishes';
import { colors, spacing, typography } from '../theme/tokens';
import { canManageMembers } from '../utils/permissions';

export function DishesScreen() {
  const { token, user } = useAuth();
  const canEdit = canManageMembers(user);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('general');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDishes = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDishes(token);
      setDishes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dishes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDishes();
  }, [token]);

  const handleAdd = async () => {
    if (!token) return;
    if (name.trim().length < 2 || category.trim().length < 2) {
      setError('Dish name and category must be at least 2 characters.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const created = await createDish(token, {
        name: name.trim(),
        category: category.trim(),
        is_active: true,
      });
      setDishes((prev) => [...prev, created]);
      setName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add dish.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (dish: Dish) => {
    if (!token) return;
    setError(null);
    try {
      const updated = await updateDish(token, dish.id, {
        is_active: !dish.is_active,
      });
      setDishes((prev) => prev.map((d) => (d.id === dish.id ? updated : d)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update dish.');
    }
  };

  const handleDelete = async (dishId: string) => {
    if (!token) return;
    setError(null);
    try {
      await deleteDish(token, dishId);
      setDishes((prev) => prev.filter((d) => d.id !== dishId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete dish.');
    }
  };

  return (
    <ScreenContainer title="Dishes" subtitle="Manage restaurant menu items">
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {canEdit ? (
        <Card title="Add Dish">
          <Input
            label="Dish Name"
            placeholder="e.g. Margherita Pizza"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="Category"
            placeholder="e.g. mains, salads, desserts"
            value={category}
            onChangeText={setCategory}
          />
          <Button title="Add Dish" onPress={handleAdd} loading={loading} />
        </Card>
      ) : null}

      <Card title={`Menu (${dishes.length})`}>
        {dishes.length === 0 ? (
          <Text style={styles.muted}>No dishes found.</Text>
        ) : (
          dishes.map((dish) => (
            <View key={dish.id} style={styles.row}>
              <View style={styles.info}>
                <Text style={styles.name}>{dish.name}</Text>
                <Text style={styles.muted}>
                  {dish.category} • {dish.is_active ? 'Active' : 'Inactive'}
                </Text>
              </View>
              {canEdit ? (
                <View style={styles.rowActions}>
                  <Button
                    title={dish.is_active ? 'Disable' : 'Enable'}
                    variant="secondary"
                    onPress={() => handleToggleActive(dish)}
                  />
                  <Button
                    title="Delete"
                    variant="danger"
                    onPress={() => handleDelete(dish.id)}
                  />
                </View>
              ) : null}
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
  muted: {
    ...typography.caption,
  },
  row: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  info: {
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.body,
    fontWeight: '600',
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
