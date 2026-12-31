import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';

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
        <TextInput
          style={styles.input}
          placeholder="Dish or Ingredient"
          placeholderTextColor="#64748b"
          value={dish}
          onChangeText={setDish}
        />
        <TextInput
          style={styles.input}
          placeholder="Quantity (e.g. 1.5)"
          placeholderTextColor="#64748b"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="decimal-pad"
        />
        <Text style={styles.label}>Reason: {reason}</Text>
        <Pressable
          style={styles.reasonButton}
          onPress={() => {
            const next = REASONS[(REASONS.indexOf(reason) + 1) % REASONS.length];
            setReason(next);
          }}
        >
          <Text style={styles.reasonText}>Change Reason</Text>
        </Pressable>
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveText}>Save Waste Log</Text>
        </Pressable>
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  label: {
    color: '#cbd5e1',
    fontSize: 14,
    marginBottom: 8,
  },
  reasonButton: {
    backgroundColor: '#334155',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  reasonText: {
    color: '#f8fafc',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#38bdf8',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15,
  },
  status: {
    color: '#38bdf8',
    marginTop: 12,
    fontSize: 13,
  },
});
