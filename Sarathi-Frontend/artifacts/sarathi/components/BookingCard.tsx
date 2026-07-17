import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Booking, BookingStatus } from '@/lib/types';

const STATUS_CONFIG: Record<
  BookingStatus,
  { label: string; color: string; bg: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  BOOKED: { label: 'Booked', color: '#D97706', bg: '#FEF3C7', icon: 'time-outline' },
  PICKED_UP: { label: 'Picked Up', color: '#2563EB', bg: '#DBEAFE', icon: 'car-outline' },
  COMPLETED: { label: 'Completed', color: '#16A34A', bg: '#DCFCE7', icon: 'checkmark-circle-outline' },
  CANCELED: { label: 'Canceled', color: '#DC2626', bg: '#FEE2E2', icon: 'close-circle-outline' },
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(amount: number) {
  return `NPR ${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

interface Props {
  booking: Booking;
  /** 'customer' shows business info; 'partner' shows user info */
  variant?: 'customer' | 'partner';
  /** Optional status action buttons (partner only) */
  onStatusChange?: (booking: Booking, newStatus: BookingStatus) => void;
  onPress?: () => void;
}

export default function BookingCard({
  booking,
  variant = 'customer',
  onStatusChange,
  onPress,
}: Props) {
  const colors = useColors();
  const status = booking.booking_status as BookingStatus;
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.BOOKED;

  const nextActions: { status: BookingStatus; label: string }[] = [];
  if (variant === 'partner' && onStatusChange) {
    if (status === 'BOOKED') {
      nextActions.push({ status: 'PICKED_UP', label: 'Mark Picked Up' });
      nextActions.push({ status: 'CANCELED', label: 'Cancel' });
    } else if (status === 'PICKED_UP') {
      nextActions.push({ status: 'COMPLETED', label: 'Mark Completed' });
    }
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.8 : 1}
    >
      {/* Header row */}
      <View style={styles.headerRow}>
        {/* Business or user avatar/name */}
        {variant === 'customer' && booking.business ? (
          <View style={styles.entityRow}>
            {booking.business.business_photo ? (
              <Image source={{ uri: booking.business.business_photo }} style={styles.entityPhoto} />
            ) : (
              <View style={[styles.entityPhoto, { backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }]}>
                <Ionicons name="storefront-outline" size={14} color={colors.primary} />
              </View>
            )}
            <Text style={[styles.entityName, { color: colors.foreground }]} numberOfLines={1}>
              {booking.business.business_name}
            </Text>
          </View>
        ) : variant === 'partner' && booking.user ? (
          <View style={styles.entityRow}>
            <View style={[styles.entityPhoto, { backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={[styles.avatarInitial, { color: colors.primary }]}>
                {booking.user.full_name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={[styles.entityName, { color: colors.foreground }]} numberOfLines={1}>
                {booking.user.full_name}
              </Text>
              <Text style={[styles.entitySub, { color: colors.mutedForeground }]} numberOfLines={1}>
                {booking.user.email}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={[styles.entityName, { color: colors.mutedForeground }]}>ID: {booking.id.slice(0, 8)}</Text>
        )}

        {/* Status badge */}
        <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={12} color={cfg.color} />
          <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      {/* Dates */}
      <View style={[styles.datesRow, { borderColor: colors.border }]}>
        <View style={styles.dateBlock}>
          <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Pickup</Text>
          <Text style={[styles.dateValue, { color: colors.foreground }]}>{formatDate(booking.pick_up_date)}</Text>
        </View>
        <View style={[styles.arrowWrap, { backgroundColor: colors.muted }]}>
          <Ionicons name="arrow-forward" size={14} color={colors.mutedForeground} />
        </View>
        <View style={[styles.dateBlock, { alignItems: 'flex-end' }]}>
          <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Return</Text>
          <Text style={[styles.dateValue, { color: colors.foreground }]}>{formatDate(booking.return_date)}</Text>
        </View>
      </View>

      {/* Details row */}
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Ionicons name="cube-outline" size={14} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground }]}>
            {booking.booked_vehicle_quantity} unit{booking.booked_vehicle_quantity !== 1 ? 's' : ''}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="timer-outline" size={14} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground }]}>
            {booking.rental_duration} {booking.pricing_type?.toLowerCase() || 'day'}{booking.rental_duration !== 1 ? 's' : ''}
          </Text>
        </View>
        <Text style={[styles.totalCost, { color: colors.primary }]}>
          {formatCurrency(booking.total_cost)}
        </Text>
      </View>

      {/* Action buttons (partner only) */}
      {nextActions.length > 0 && (
        <View style={[styles.actionsRow, { borderTopColor: colors.border }]}>
          {nextActions.map(({ status: nextStatus, label }) => (
            <TouchableOpacity
              key={nextStatus}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: nextStatus === 'CANCELED' ? '#FEE2E2' : colors.primary,
                  borderColor: nextStatus === 'CANCELED' ? '#DC2626' : colors.primary,
                },
              ]}
              onPress={() => onStatusChange!(booking, nextStatus)}
            >
              <Text
                style={[
                  styles.actionBtnText,
                  { color: nextStatus === 'CANCELED' ? '#DC2626' : '#fff' },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 8,
  },
  entityRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  entityPhoto: { width: 32, height: 32, borderRadius: 16 },
  avatarInitial: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  entityName: { fontSize: 14, fontFamily: 'Inter_600SemiBold', flex: 1 },
  entitySub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  datesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dateBlock: { flex: 1, gap: 3 },
  dateLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  dateValue: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  arrowWrap: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginHorizontal: 8 },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detailText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  totalCost: { marginLeft: 'auto', fontSize: 15, fontFamily: 'Inter_700Bold' },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  actionBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
});
