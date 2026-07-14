import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Vehicle } from '@/lib/types';

interface VehicleCardProps {
  vehicle: Vehicle;
  onPress?: () => void;
  showBusiness?: boolean;
}

const FUEL_ICONS: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  Electric: 'lightning-bolt',
  Petrol: 'gas-station',
  Diesel: 'gas-station',
  Hybrid: 'leaf',
  CNG: 'gas-cylinder',
};

export default function VehicleCard({
  vehicle,
  onPress,
  showBusiness = false,
}: VehicleCardProps) {
  const colors = useColors();
  const photo = vehicle.photos[0];

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {photo ? (
        <Image source={{ uri: photo }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: colors.secondary }]}>
          <Ionicons name="car-outline" size={40} color={colors.mutedForeground} />
        </View>
      )}
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={[styles.model, { color: colors.foreground }]} numberOfLines={1}>
            {vehicle.company} {vehicle.model}
          </Text>
          <View style={[styles.availBadge, { backgroundColor: vehicle.available_number > 0 ? colors.successLight : '#FEE2E2' }]}>
            <Text style={[styles.availText, { color: vehicle.available_number > 0 ? colors.success : colors.destructive }]}>
              {vehicle.available_number}/{vehicle.total_number}
            </Text>
          </View>
        </View>

        <View style={styles.tags}>
          <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
            <Ionicons name="car-sport-outline" size={12} color={colors.mutedForeground} />
            <Text style={[styles.tagText, { color: colors.mutedForeground }]}>{vehicle.type}</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
            <MaterialCommunityIcons
              name={FUEL_ICONS[vehicle.fuel_type] ?? 'gas-station'}
              size={12}
              color={colors.mutedForeground}
            />
            <Text style={[styles.tagText, { color: colors.mutedForeground }]}>{vehicle.fuel_type}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.price, { color: colors.primary }]}>
            Rs. {vehicle.amount.toLocaleString()}
          </Text>
          <Text style={[styles.pricingType, { color: colors.mutedForeground }]}>
            / {vehicle.pricing_type.toLowerCase()}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  image: {
    width: '100%',
    height: 160,
  },
  imagePlaceholder: {
    width: '100%',
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 14,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  model: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    flex: 1,
  },
  availBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  availText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  tags: {
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  price: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  pricingType: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
});
