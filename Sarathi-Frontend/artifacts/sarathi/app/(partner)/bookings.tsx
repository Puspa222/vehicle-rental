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
import type { Booking, BookingStatus } from '@/lib/types';
import { useDialog } from '@/context/DialogContext';

const STATUS_TABS = [
  { label: 'All', value: '' },
  { label: 'Booked', value: 'BOOKED' },
  { label: 'Picked Up', value: 'PICKED_Up' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Canceled', value: 'CANCELED' },
];

const STATUS_CONFIRM: Partial<Record<BookingStatus, string>> = {
  PICKED_UP: 'Mark this booking as picked up?',
  COMPLETED: 'Mark this booking as completed?',
  CANCELED: 'Cancel this booking? This cannot be undone.',
};

export default function PartnerBookingsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();
  const dialog = useDialog();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  const [activeStatus, setActiveStatus] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const params: Record<string, string> = { page: '1', limit: '20' };
  if (activeStatus) params['booking_status'] = activeStatus;

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['business-bookings', activeStatus],
    queryFn: () => api.bookings.getBusinessBookings(params),
  });

  const bookings = data?.items ?? [];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleStatusChange = useCallback(
    (booking: Booking, newStatus: BookingStatus) => {
      const msg = STATUS_CONFIRM[newStatus] ?? `Update status to ${newStatus}?`;
      dialog.confirm({
        title: 'Confirm',
        message: msg,
        confirmLabel: 'Confirm',
        variant: newStatus === 'CANCELED' ? 'destructive' : 'default',
        onConfirm: async () => {
          setUpdatingId(booking.id);
          try {
            await api.bookings.updateBusinessStatus(booking.id, newStatus);
            await queryClient.invalidateQueries({ queryKey: ['business-bookings'] });
          } catch (e: unknown) {
            dialog.alert('Error', e instanceof Error ? e.message : 'Update failed', { variant: 'error' });
          } finally {
            setUpdatingId(null);
          }
        },
      });
    },
    [queryClient],
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Bookings</Text>
          {data?.total != null && (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {data.total} total · {data.unread_count ?? 0} new
            </Text>
          )}
        </View>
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
          renderItem={({ item }) => (
            <View style={updatingId === item.id ? styles.dimmed : undefined}>
              <BookingCard
                booking={item}
                variant="partner"
                onStatusChange={handleStatusChange}
              />
            </View>
          )}
          contentContainerStyle={[styles.list, { paddingBottom: botPad }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No bookings yet</Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                Bookings from customers will appear here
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
  header: { paddingHorizontal: 20, paddingBottom: 8 },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 2 },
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
  dimmed: { opacity: 0.5 },
  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', paddingHorizontal: 40 },
});
