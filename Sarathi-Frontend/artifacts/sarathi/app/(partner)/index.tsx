import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import VehicleCard from '@/components/VehicleCard';

export default function PartnerHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { user } = useAuth();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  const { data: business, isLoading: bizLoading, error: bizError, refetch: refetchBiz } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.whoAmI.getMe(),
    retry: 1,
  });

  const { data: vehiclesData, isLoading: vehLoading, refetch: refetchVeh } = useQuery({
    queryKey: ['vehicles-mine', business?.id],
    queryFn: () => api.vehicles.list({ page: "1", limit: "30", business_id: business?.business_details?.id ?? '' }),
    enabled: !!business?.id && business.business_details?.kyc_status === 'APPROVED',
  });

  const { data: countData, isLoading: isCountLoading, refetch: refetchCount } = useQuery({
    queryKey: ['booking-count'],
    queryFn: () => api.bookings.getBookingCount(),
    enabled: !!business?.id && business.business_details?.kyc_status === 'APPROVED',
  });

  const isLoading = bizLoading || isCountLoading;
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchBiz(), refetchVeh(), refetchCount()]);
    setRefreshing(false);
  }, [refetchBiz, refetchVeh, refetchCount]);

  const kycStatus = business?.business_details?.kyc_status;
  const kycCompleted = business?.business_details?.details_completed;

  // Calculate total available vehicles
  const totalAvailable = vehiclesData?.items?.reduce((s, v) => s + v.available_number, 0) ?? 0;
  const totalVehicle = vehiclesData?.items?.reduce((s,v)=> s + v.total_number,0)?? 0;
  
  // Booking stats
  const totalBookings = countData?.total ?? 0;
  const bookedCount = countData?.booked ?? 0;
  const completedCount = countData?.completed ?? 0;
  const pickedUpCount = countData?.picked_up ?? 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.greeting}>Good day,</Text>
          <Text style={styles.name} numberOfLines={1}>{user?.full_name ?? 'Partner'}</Text>
        </View>
        <View style={[styles.avatarWrap, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Text style={styles.avatarText}>
            {(user?.full_name ?? 'P').charAt(0).toUpperCase()}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingBlock}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : !kycCompleted || bizError ? (
          // KYC Not Done
          <View style={[styles.kycCard, { backgroundColor: colors.accent + '18', borderColor: colors.accent + '40' }]}>
            <Ionicons name="shield-outline" size={40} color={colors.accent} />
            <Text style={[styles.kycTitle, { color: colors.foreground }]}>
              Complete Verification
            </Text>
            <Text style={[styles.kycDesc, { color: colors.mutedForeground }]}>
              Verify your identity and business to start listing vehicles on Sarathi.
            </Text>
            <TouchableOpacity
              style={[styles.kycBtn, { backgroundColor: colors.accent }]}
              onPress={() => router.push('/(partner)/kyc-personal')}
              activeOpacity={0.85}
            >
              <Text style={styles.kycBtnText}>Start Verification</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : kycStatus === 'PENDING' ? (
          // KYC Pending
          <View style={[styles.kycCard, { backgroundColor: colors.pendingLight, borderColor: colors.pending + '40' }]}>
            <Ionicons name="hourglass-outline" size={40} color={colors.pending} />
            <Text style={[styles.kycTitle, { color: colors.foreground }]}>
              Verification In Progress
            </Text>
            <Text style={[styles.kycDesc, { color: colors.mutedForeground }]}>
              Our team is reviewing your documents. You'll be able to list vehicles once approved.
            </Text>
          </View>
        ) : kycStatus === 'REJECTED' ? (
          <View style={[styles.kycCard, { backgroundColor: colors.destructive + '18', borderColor: colors.accent + '40' }]}>
            <Ionicons name="ban-sharp" size={40} color={colors.destructive} />
            <Text style={[styles.kycTitle, { color: colors.foreground }]}>
              Verification Rejected
            </Text>
            <Text style={[styles.kycDesc, { color: colors.mutedForeground }]}>
              Check your mail for reason. Verify your identity and business to start listing vehicles on Sarathi.
            </Text>
            <TouchableOpacity
              style={[styles.kycBtn, { backgroundColor: colors.accent }]}
              onPress={() => router.push('/(partner)/kyc-personal')}
              activeOpacity={0.85}
            >
              <Text style={styles.kycBtnText}>Start Verification</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : kycStatus === 'APPROVED' ? (
          // KYC Approved - show dashboard
          <View style={styles.dashboard}>
            {/* Stats row - Vehicles */}
            <View style={styles.statsRow}>
              <StatCard
                label="Total Vehicles"
                value={String(totalVehicle)}
                icon="car-outline"
                colors={colors}
              />
              <StatCard
                label="Available"
                value={String(totalAvailable)}
                icon="checkmark-circle-outline"
                colors={colors}
              />
            </View>

            {/* Stats row - Bookings */}
            <View style={styles.statsRow}>
              <StatCard
                label="Total Bookings"
                value={String(totalBookings)}
                icon="calendar-outline"
                colors={colors}
              />
              <StatCard
                label="Active"
                value={String(bookedCount + pickedUpCount)}
                icon="time-outline"
                colors={colors}
              />
              <StatCard
                label="Completed"
                value={String(completedCount)}
                icon="checkmark-done-outline"
                colors={colors}
              />
            </View>

            {/* Quick Actions */}
            <View style={styles.quickActions}>
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push('/(partner)/vehicles')}
              >
                <View style={[styles.actionIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="car-outline" size={24} color={colors.primary} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.foreground }]}>My Vehicles</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push('/(partner)/bookings')}
              >
                <View style={[styles.actionIcon, { backgroundColor: colors.accent + '20' }]}>
                  <Ionicons name="calendar-outline" size={24} color={colors.accent} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.foreground }]}>Bookings</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push('/(partner)/vehicle-add')}
              >
                <View style={[styles.actionIcon, { backgroundColor: colors.success + '20' }]}>
                  <Ionicons name="add-circle-outline" size={24} color={colors.success} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.foreground }]}>Add Vehicle</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            {/* Vehicles */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Your Listings
                </Text>
                <TouchableOpacity onPress={() => router.push('/(partner)/vehicles')}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
                </TouchableOpacity>
              </View>
              {vehLoading ? (
                <ActivityIndicator color={colors.primary} />
              ) : !vehiclesData?.items?.length ? (
                <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Ionicons name="car-outline" size={32} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    No vehicles listed yet
                  </Text>
                  <TouchableOpacity
                    style={[styles.addVehicleBtn, { backgroundColor: colors.primary }]}
                    onPress={() => router.push('/(partner)/vehicle-add')}
                  >
                    <Text style={styles.addVehicleBtnText}>Add Vehicle</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                vehiclesData.items.slice(0, 3).map(v => (
                  <VehicleCard key={v.id} vehicle={v} />
                ))
              )}
            </View>
          </View>
        ) : null}

        {/* Business info card */}
        {business && kycStatus === 'APPROVED' && (
          <View style={[styles.bizCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="storefront-outline" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bizName, { color: colors.foreground }]}>
                {business?.business_details?.business_name}
              </Text>
              <Text style={[styles.bizLoc, { color: colors.mutedForeground }]}>
                {business.business_details?.address?.local_body}, {business.business_details?.address?.district}
              </Text>
            </View>
            <View style={[styles.approvedBadge, { backgroundColor: colors.successLight }]}>
              <Text style={[styles.approvedText, { color: colors.success }]}>Verified</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({
  label,
  value,
  icon,
  colors,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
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
    paddingBottom: 20,
  },
  greeting: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontFamily: 'Inter_400Regular' },
  name: { color: '#fff', fontSize: 20, fontFamily: 'Inter_700Bold', marginTop: 2 },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontFamily: 'Inter_700Bold' },
  content: { padding: 20, gap: 16 },
  loadingBlock: { paddingVertical: 40, alignItems: 'center' },
  kycCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  kycTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  kycDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 20 },
  kycBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 4,
  },
  kycBtnText: { color: '#fff', fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  dashboard: { gap: 16 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  section: { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  seeAll: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  emptyBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  addVehicleBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  addVehicleBtnText: { color: '#fff', fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  bizCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  bizName: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  bizLoc: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  approvedBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  approvedText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  quickActions: {
    flexDirection: 'column',
    gap: 10,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});