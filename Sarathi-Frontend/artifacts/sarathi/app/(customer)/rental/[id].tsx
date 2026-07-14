import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import VehicleCard from '@/components/VehicleCard';

export default function RentalDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const { data: business, isLoading: bizLoading } = useQuery({
    queryKey: ['business', id],
    queryFn: () => api.business.getById(id!),
    enabled: !!id,
  });

  const { data: vehiclesData, isLoading: vehLoading } = useQuery({
    queryKey: ['vehicles-rental', id],
    queryFn: () => api.vehicles.list({ business_id: id! }),
    enabled: !!id,
  });

  const vehicles = vehiclesData?.items ?? [];
  const isLoading = bizLoading;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: botPad + 24 }}
      >
        {/* Hero */}
        <View style={styles.hero}>
          {business?.business_photo ? (
            <Image source={{ uri: business.business_photo }} style={styles.heroImage} resizeMode="cover" />
          ) : (
            <View style={[styles.heroPlaceholder, { backgroundColor: colors.primary }]}>
              <Ionicons name="storefront-outline" size={56} color="rgba(255,255,255,0.6)" />
            </View>
          )}
          {/* Overlay back button */}
          <TouchableOpacity
            style={[styles.backBtn, { top: topPad + 8, backgroundColor: 'rgba(0,0,0,0.45)' }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <View style={styles.content}>
            {/* Business info */}
            <View style={styles.bizBlock}>
              <Text style={[styles.bizName, { color: colors.foreground }]}>
                {business?.business_name}
              </Text>

              <View style={styles.metaRow}>
                <Ionicons name="location-outline" size={15} color={colors.mutedForeground} />
                <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                  {business?.address?.tole}, {business?.address?.local_body},{' '}
                  {business?.address?.district}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Ionicons name="document-text-outline" size={15} color={colors.mutedForeground} />
                <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                  PAN: {business?.pan_number}
                </Text>
              </View>

              <View style={[styles.verifiedBadge, { backgroundColor: colors.successLight }]}>
                <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                <Text style={[styles.verifiedText, { color: colors.success }]}>
                  Verified by Sarathi
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Vehicles */}
            <View style={styles.vehiclesSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Available Vehicles
              </Text>
              {vehLoading ? (
                <ActivityIndicator color={colors.primary} />
              ) : vehicles.length === 0 ? (
                <View style={styles.emptyVeh}>
                  <Ionicons name="car-outline" size={32} color={colors.mutedForeground} />
                  <Text style={[styles.emptyVehText, { color: colors.mutedForeground }]}>
                    No vehicles listed yet
                  </Text>
                </View>
              ) : (
                vehicles.map(v => <VehicleCard key={v.id} vehicle={v} />)
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { position: 'relative' },
  heroImage: { width: '100%', height: 260 },
  heroPlaceholder: { width: '100%', height: 260, alignItems: 'center', justifyContent: 'center' },
  backBtn: {
    position: 'absolute',
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { padding: 40, alignItems: 'center' },
  content: { padding: 20, gap: 16 },
  bizBlock: { gap: 10 },
  bizName: { fontSize: 22, fontFamily: 'Inter_700Bold', letterSpacing: -0.3 },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  metaText: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  verifiedText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  divider: { height: 1 },
  vehiclesSection: { gap: 12 },
  sectionTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  emptyVeh: { alignItems: 'center', gap: 8, paddingVertical: 24 },
  emptyVehText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
});
