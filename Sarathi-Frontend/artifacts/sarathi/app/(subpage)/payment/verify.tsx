import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import Button from '@/components/Button';
import type { Booking, PaymentVerifyResponseDTO } from '@/lib/types';

export default function PaymentVerifyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const params = useLocalSearchParams<{ pidx?: string; payment_url?: string }>();

  const pidx = params.pidx || '';
  const paymentUrl = params.payment_url ? decodeURIComponent(params.payment_url) : '';

  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<PaymentVerifyResponseDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleVerify = useCallback(async () => {
    if (!pidx) {
      setErrorMsg('Missing payment transaction ID (pidx).');
      setLoading(false);
      return;
    }

    setVerifying(true);
    setErrorMsg(null);

    try {
      const res = await api.bookings.verifyPayment(pidx);
      setResult(res);
    } catch (err: any) {
      console.error('Payment verification failed:', err);
      setErrorMsg(err.message || 'Failed to verify payment status.');
    } finally {
      setLoading(false);
      setVerifying(false);
    }
  }, [pidx]);

  useEffect(() => {
    handleVerify();
  }, [handleVerify]);

  const handleOpenKhalti = async () => {
    if (!paymentUrl) return;
    try {
      if (Platform.OS === 'web') {
        window.open(paymentUrl, '_blank');
      } else {
        await WebBrowser.openBrowserAsync(paymentUrl);
        // After closing browser, verify payment status again
        handleVerify();
      }
    } catch (err) {
      console.error('Failed to open payment URL:', err);
    }
  };

  const isPaid = result?.payment_status === 'COMPLETED' || result?.payment_status === 'PAID' || result?.booking?.payment_status === 'PAID';
  const isFailed = result?.payment_status === 'FAILED' || result?.payment_status === 'User canceled' || result?.payment_status === 'Expired';
  const isPending = result?.payment_status === 'PENDING' || result?.payment_status === 'INITIATED';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.replace('/(customer)/customer_bookings')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Payment Verification</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {loading || verifying ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.stateTitle, { color: colors.foreground }]}>
              Verifying Payment...
            </Text>
            <Text style={[styles.stateDesc, { color: colors.mutedForeground }]}>
              Please wait while we check your payment status with Khalti.
            </Text>
          </View>
        ) : errorMsg ? (
          <View style={[styles.stateCard, { borderColor: colors.destructive }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
              <Ionicons name="alert-circle-outline" size={48} color={colors.destructive} />
            </View>
            <Text style={[styles.stateTitle, { color: colors.foreground }]}>Verification Error</Text>
            <Text style={[styles.stateDesc, { color: colors.mutedForeground }]}>{errorMsg}</Text>
            
            <View style={styles.actionGroup}>
              <Button title="Try Again" onPress={handleVerify} size="lg" />
              <TouchableOpacity
                style={[styles.secondaryBtn, { borderColor: colors.border }]}
                onPress={() => router.replace('/(customer)/customer_bookings')}
              >
                <Text style={[styles.secondaryBtnText, { color: colors.foreground }]}>
                  View My Bookings
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : isPaid ? (
          <View style={[styles.stateCard, { borderColor: '#10B981' }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
              <Ionicons name="checkmark-circle-outline" size={56} color="#10B981" />
            </View>

            <Text style={[styles.stateTitle, { color: colors.foreground }]}>
              Payment Successful!
            </Text>
            <Text style={[styles.stateDesc, { color: colors.mutedForeground }]}>
              {result?.message || 'Your payment was completed and your booking is confirmed.'}
            </Text>

            {/* Receipt / Details Card */}
            {result?.booking && (
              <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Booking ID:</Text>
                  <Text style={[styles.detailValue, { color: colors.foreground }]}>
                    {result.booking.id.slice(0, 8)}...
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Payment Status:</Text>
                  <View style={styles.badgePaid}>
                    <Text style={styles.badgePaidText}>PAID</Text>
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Booking Status:</Text>
                  <Text style={[styles.detailValue, { color: colors.foreground }]}>
                    {result.booking_status || result.booking.booking_status}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Total Cost:</Text>
                  <Text style={[styles.totalValue, { color: colors.primary }]}>
                    Rs. {result.booking.total_cost.toFixed(2)}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.actionGroup}>
              <Button
                title="Go to My Bookings"
                onPress={() => router.replace('/(customer)/customer_bookings')}
                size="lg"
              />
            </View>
          </View>
        ) : isFailed ? (
          <View style={[styles.stateCard, { borderColor: colors.destructive }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
              <Ionicons name="close-circle-outline" size={56} color={colors.destructive} />
            </View>

            <Text style={[styles.stateTitle, { color: colors.foreground }]}>Payment Failed</Text>
            <Text style={[styles.stateDesc, { color: colors.mutedForeground }]}>
              {result?.message || 'The payment was not completed or was canceled.'}
            </Text>

            <View style={styles.actionGroup}>
              {paymentUrl ? (
                <Button title="Retry Khalti Payment" onPress={handleOpenKhalti} size="lg" />
              ) : null}
              <TouchableOpacity
                style={[styles.secondaryBtn, { borderColor: colors.border }]}
                onPress={() => router.replace('/(customer)/customer_bookings')}
              >
                <Text style={[styles.secondaryBtnText, { color: colors.foreground }]}>
                  View My Bookings
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Pending or custom status */
          <View style={[styles.stateCard, { borderColor: colors.border }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(99, 102, 241, 0.1)' }]}>
              <Ionicons name="wallet-outline" size={48} color={colors.primary} />
            </View>

            <Text style={[styles.stateTitle, { color: colors.foreground }]}>Complete Payment</Text>
            <Text style={[styles.stateDesc, { color: colors.mutedForeground }]}>
              Payment is currently pending. Please proceed to Khalti to finish payment.
            </Text>

            <View style={styles.actionGroup}>
              {paymentUrl && (
                <Button title="Pay via Khalti" onPress={handleOpenKhalti} size="lg" />
              )}
              <Button title="Check Status Again" onPress={handleVerify} variant="outline" size="lg" />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  content: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateCard: {
    width: '100%',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 16,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  stateDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  detailsCard: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginTop: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  detailValue: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  totalValue: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  badgePaid: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgePaidText: {
    color: '#10B981',
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  actionGroup: {
    width: '100%',
    gap: 12,
    marginTop: 12,
  },
  secondaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
