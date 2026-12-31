import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ScreenContainer } from '../components/ScreenContainer';
import { colors, spacing, typography } from '../theme/tokens';

const REASONS = ['spoilage', 'over_prep', 'burnt', 'plate_waste', 'dropped', 'other'] as const;

export function WasteEntryScreen() {
  const [dish, setDish] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState<(typeof REASONS)[number]>('over_prep');
  const [status, setStatus] = useState<string | null>(null);

  const handleSave = () => {
    if (!dish.trim() || Number(quantity) <= 0) {
      setStatus('Enter a dish name and a quantity greater than 0.');
      return;
    }
    setStatus(`Recorded ${quantity} (${reason}) for ${dish.trim()}.`);
    setDish('');
    setQuantity('');
  };

  return (
    <ScreenContainer title="Waste Entry" subtitle="Log food waste during your shift">
      <Card title="New Waste Record">
        <Input
          label="Dish or Ingredient"
          placeholder="e.g. Grilled Salmon"
          value={dish}
          onChangeText={setDish}
        />
        <Input
          label="Quantity"
          placeholder="e.g. 1.5"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="decimal-pad"
        />
        <Text style={styles.label}>Reason: {reason}</Text>
        <View style={styles.actions}>
          <Button
            title="Change Reason"
            variant="secondary"
            onPress={() => {
              const next = REASONS[(REASONS.indexOf(reason) + 1) % REASONS.length];
              setReason(next);
            }}
          />
          <Button title="Save Waste Log" onPress={handleSave} />
        </View>
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.label,
    marginBottom: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
  },
  status: {
    color: colors.primary,
    marginTop: spacing.md,
    fontSize: 13,
  },
});
