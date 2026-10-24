import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import Button from '@/components/Button';
import { useDialog } from '@/context/DialogContext';

export default function VehicleAvailabilityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  const dialog = useDialog();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const { data: vehicle, isLoading: fetching } = useQuery({
    queryKey: ['vehicle', vehicleId],
    queryFn: () => api.vehicles.getById(vehicleId!),
    enabled: !!vehicleId,
  });

  const [available, setAvailable] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Initialise from fetched vehicle (once)
  const current = available ?? (vehicle?.available_number ?? 0);
  const total = vehicle?.total_number ?? 0;

  function decrement() {
    setAvailable(prev => Math.max(0, (prev ?? vehicle?.available_number ?? 0) - 1));
  }

  function increment() {
    setAvailable(prev => Math.min(total, (prev ?? vehicle?.available_number ?? 0) + 1));
  }

  async function handleSave() {
    if (!vehicleId) return;
    setLoading(true);
    try {
      await api.vehicles.updateAvailability(vehicleId, current);
      await queryClient.invalidateQueries({ queryKey: ['vehicles-mine'] });
      await queryClient.invalidateQueries({ queryKey: ['vehicle', vehicleId] });
      router.back();
    } catch (e: unknown) {
      dialog.alert('Error', e instanceof Error ? e.message : 'Failed to update availability');
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <View style={[styles.root, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const pct = total > 0 ? current / total : 0;
  const barColor = pct === 0 ? colors.destructive : pct < 0.4 ? '#E8A020' : colors.success;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Update Availability</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={[styles.body, { paddingBottom: botPad + 24 }]}>
        {/* Vehicle info */}
        {vehicle && (
          <View style={[styles.vehicleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="car-outline" size={20} color={colors.mutedForeground} />
            <View style={styles.vehicleInfo}>
              <Text style={[styles.vehicleName, { color: colors.foreground }]}>
                {vehicle.company} {vehicle.model}
              </Text>
              <Text style={[styles.vehicleType, { color: colors.mutedForeground }]}>
                {vehicle.type} · {vehicle.fuel_type}
              </Text>
            </View>
          </View>
        )}

        {/* Progress bar */}
        <View style={styles.progressSection}>
          <View style={[styles.progressTrack, { backgroundColor: colors.secondary }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${pct * 100}%` as `${number}%`, backgroundColor: barColor },
              ]}
            />
          </View>
          <View style={styles.progressLabels}>
            <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>0</Text>
            <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>{total} total</Text>
          </View>
        </View>

        {/* Stepper */}
        <View style={styles.stepperSection}>
          <Text style={[styles.stepperLabel, { color: colors.mutedForeground }]}>
            Available units
          </Text>

          <View style={styles.stepper}>
            <TouchableOpacity
              style={[
                styles.stepBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
                current === 0 && styles.stepBtnDisabled,
              ]}
              onPress={decrement}
              disabled={current === 0}
            >
              <Ionicons name="remove" size={24} color={current === 0 ? colors.mutedForeground : colors.foreground} />
            </TouchableOpacity>

            <View style={[styles.stepValue, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.stepValueText, { color: barColor }]}>{current}</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.stepBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
                current === total && styles.stepBtnDisabled,
              ]}
              onPress={increment}
              disabled={current === total}
            >
              <Ionicons name="add" size={24} color={current === total ? colors.mutedForeground : colors.foreground} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.stepperHint, { color: colors.mutedForeground }]}>
            {current === 0
              ? 'Vehicle marked as unavailable'
              : current === total
              ? 'All units available'
              : `${total - current} unit${total - current !== 1 ? 's' : ''} currently rented out`}
          </Text>
        </View>

        <Button
          title="Save Availability"
          onPress={handleSave}
          loading={loading}
          size="lg"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  body: { flex: 1, padding: 24, gap: 28 },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  vehicleInfo: { flex: 1, gap: 2 },
  vehicleName: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  vehicleType: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  progressSection: { gap: 6 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    minWidth: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  stepperSection: { alignItems: 'center', gap: 16 },
  stepperLabel: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: { opacity: 0.4 },
  stepValue: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValueText: { fontSize: 36, fontFamily: 'Inter_700Bold' },
  stepperHint: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center' },
});
