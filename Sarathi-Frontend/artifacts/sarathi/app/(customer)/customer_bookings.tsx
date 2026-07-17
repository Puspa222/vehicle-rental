import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import BookingCard from '@/components/BookingCard';
import type { Booking } from '@/lib/types';

const STATUS_TABS = [
  { label: 'All', value: 'TOTAL' },
  { label: 'Active', value: 'BOOKED' },
  { label: 'Picked Up', value: 'PICKED_UP' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Canceled', value: 'CANCELED' },
];

export default function CustomerBookingsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  const [activeStatus, setActiveStatus] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const params: Record<string, string> = { page: '1', limit: '20' };
  if (activeStatus) params['booking_status'] = activeStatus;

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['my-bookings', activeStatus],
    queryFn: () => api.bookings.getMyBookings(params),
  });

  const {data: countData, isLoading: isCountLoading, refetch: refetchCount} = useQuery({
    queryKey: ['booking-count'],
    queryFn: () => api.bookings.getBookingCount(),
  });

  const bookings = data?.items ?? [];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>My Bookings</Text>
        {countData?.total != null && (
          <Text style={[styles.count, { color: colors.mutedForeground }]}>
            {countData.total} total
          </Text>
        )}
      </View>

      {/* Status tabs */}
      <FlatList
        horizontal
        data={STATUS_TABS}
        keyExtractor={t => t.value}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.tab,
              {
                backgroundColor: activeStatus === item.value ? colors.primary : colors.card,
                borderColor: activeStatus === item.value ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setActiveStatus(item.value)}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeStatus === item.value ? '#fff' : colors.mutedForeground },
              ]}
            >
              {item.label}
              
            </Text>
          </TouchableOpacity>
        )}
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={bookings as Booking[]}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <BookingCard booking={item} variant="customer" />}
          contentContainerStyle={[styles.list, { paddingBottom: botPad }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🗓️</Text>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No bookings yet</Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                Browse vehicles and make your first booking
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
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  count: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  tabList: { paddingHorizontal: 20, paddingVertical: 10, gap: 8 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', paddingHorizontal: 40 },
});
