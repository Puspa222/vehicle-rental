import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import VehicleCard from '@/components/VehicleCard';
import type { Vehicle } from '@/lib/types';

export default function VehiclesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  const { data: business } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.whoAmI.getMe(),
    retry: 1,
  });

  const {
    data: vehiclesData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['vehicles-mine', business?.id],
    queryFn: () => api.vehicles.list({ business_id: business?.id ?? '' }),
    enabled: !!business?.id,
  });

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const vehicles = vehiclesData?.items ?? [];

  const renderItem = ({ item }: { item: Vehicle }) => (
    <View style={styles.vehicleItem}>
      <VehicleCard vehicle={item} />
      <View style={[styles.actionRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push({ pathname: '/(partner)/vehicle-edit', params: { vehicleId: item.id } })}
        >
          <Ionicons name="create-outline" size={15} color={colors.primary} />
          <Text style={[styles.actionText, { color: colors.primary }]}>Edit</Text>
        </TouchableOpacity>
        <View style={[styles.actionDivider, { backgroundColor: colors.border }]} />
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push({ pathname: '/(partner)/vehicle-availability', params: { vehicleId: item.id } })}
        >
          <Ionicons name="swap-vertical-outline" size={15} color={'#E8A020'} />
          <Text style={[styles.actionText, { color: '#E8A020' }]}>Availability</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const isApproved = business?.business_details?.kyc_status === 'APPROVED';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Vehicles</Text>
        {isApproved && (
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/(partner)/vehicle-add')}
          >
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {!isApproved ? (
        <View style={styles.gatedBox}>
          <Ionicons name="lock-closed-outline" size={40} color={colors.mutedForeground} />
          <Text style={[styles.gatedTitle, { color: colors.foreground }]}>
            Verification Required
          </Text>
          <Text style={[styles.gatedDesc, { color: colors.mutedForeground }]}>
            Complete your KYC verification to list vehicles
          </Text>
        </View>
      ) : isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={vehicles}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: botPad }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          scrollEnabled={vehicles.length > 0}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="car-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                No vehicles yet
              </Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                Tap the + button to add your first listing
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', paddingHorizontal: 40 },
  gatedBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 },
  gatedTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  gatedDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  vehicleItem: { marginBottom: 12 },
  actionRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    overflow: 'hidden',
    marginTop: -14,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
  },
  actionDivider: { width: StyleSheet.hairlineWidth },
  actionText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
});
