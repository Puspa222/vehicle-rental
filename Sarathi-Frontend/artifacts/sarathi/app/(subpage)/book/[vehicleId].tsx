import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import Button from '@/components/Button';
import Input from '@/components/Input';
import DatePickerModal from '@/components/DatePickerModal';
import * as WebBrowser from 'expo-web-browser';
import { useDialog } from '@/context/DialogContext';

export const PRICING_TYPES = ['Hourly', 'Daily', 'Weekly', 'Monthly'];

// Helper to calculate rental duration based on pricing type
function getRentalDurationInHours(pricingType: string, duration: number): number {
  switch (pricingType) {
    case 'Hourly':
      return duration;
    case 'Daily':
      return duration * 24;
    case 'Weekly':
      return duration * 24 * 7;
    case 'Monthly':
      return duration * 24 * 30;
    default:
      return duration;
  }
}

// Helper to format date for display
function formatDateTime(date: Date): string {
  return date.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// Helper to format date for API
function formatDateForAPI(date: Date): string {
  return date.toISOString();
}

export default function BookVehicleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const params = useLocalSearchParams<{
    vehicleId: string;
    vehicleName: string;
    pricePerUnit: string;
    pricingType: string;
    available: string;
  }>();

  const vehicleId = params.vehicleId || '';
  const vehicleName = params.vehicleName || '';
  const pricePerUnit = parseFloat(params.pricePerUnit || '0');
  const pricingType = params.pricingType || 'Daily';
  const availableVehicles = parseInt(params.available || '0');

  const [quantity, setQuantity] = useState(1);
  const [rentalDuration, setRentalDuration] = useState(1);
  const [pickUpDate, setPickUpDate] = useState<Date>(() => {
    const date = new Date();
    date.setHours(date.getHours() + 2); // 2 hours from now
    return date;
  });
  const [returnDate, setReturnDate] = useState<Date>(() => {
    const date = new Date();
    const hoursToAdd = getRentalDurationInHours(pricingType, 1);
    date.setHours(date.getHours() + 2 + hoursToAdd);
    return date;
  });
  const [totalCost, setTotalCost] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [showPickUpPicker, setShowPickUpPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingVehicle, setLoadingVehicle] = useState(false);
  const [vehicleDetails, setVehicleDetails] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dialog = useDialog();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  // Fetch vehicle details
  useEffect(() => {
    if (vehicleId) {
      fetchVehicleDetails();
    }
  }, [vehicleId]);

  const fetchVehicleDetails = async () => {
    setLoadingVehicle(true);
    try {
      const response = await api.vehicles.getById(vehicleId);
      setVehicleDetails(response);
    } catch (error) {
      console.error('Failed to fetch vehicle details:', error);
    } finally {
      setLoadingVehicle(false);
    }
  };

  // Auto-calculate return date and total cost
  useEffect(() => {
    calculateReturnDate();
    calculateTotalCost();
  }, [pickUpDate, rentalDuration, pricingType, quantity, pricePerUnit]);

  const calculateReturnDate = () => {
    if (!pickUpDate) return;
    const durationInHours = getRentalDurationInHours(pricingType, rentalDuration);
    const newReturnDate = new Date(pickUpDate);
    newReturnDate.setHours(newReturnDate.getHours() + durationInHours);
    setReturnDate(newReturnDate);
  };

  const calculateTotalCost = () => {
    const durationInHours = getRentalDurationInHours(pricingType, rentalDuration);
    const cost = pricePerUnit * rentalDuration * quantity;
    setTotalCost(cost);
  };

  const validate = () => {
    const errs: Record<string, string> = {};

    if (quantity < 1) errs.quantity = 'Minimum quantity is 1';
    if (quantity > availableVehicles) errs.quantity = `Only ${availableVehicles} vehicles available`;
    if (!pickUpDate) errs.pickUpDate = 'Select pick-up date';

    // Validate pick up is in the future
    if (pickUpDate && pickUpDate < new Date()) {
      errs.pickUpDate = 'Pick-up date must be in the future';
    }

    if (rentalDuration < 1) {
      errs.duration = `Minimum rental period is 1 ${pricingType.toLowerCase()}`;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const durationInHours = getRentalDurationInHours(pricingType, rentalDuration);

      const bookingData = {
        vehicle_id: vehicleId,
        booked_vehicle_quantity: quantity,
        pick_up_date: formatDateForAPI(pickUpDate),
        return_date: formatDateForAPI(returnDate),
        rental_duration: totalCost / pricePerUnit,
        // price_per_unit: pricePerUnit,
        // total_cost: totalCost,
        // pricing_type: pricingType,
        remarks: remarks || 'No additional remarks',
      };

      const res = await api.bookings.create(bookingData);

      if (res.payment_url) {
        if (Platform.OS === 'web') {
          window.open(res.payment_url, '_blank');
        } else {
          WebBrowser.openBrowserAsync(res.payment_url);
        }
        router.push({
          pathname: '/(subpage)/payment/verify',
          params: {
            pidx: res.pidx,
            payment_url: encodeURIComponent(res.payment_url),
          },
        });
      } else {
        router.push('/(customer)/customer_bookings');
      }
    } catch (error: any) {
      dialog.alert('Booking Failed', error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  if (loadingVehicle) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
          Loading vehicle details...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Book Vehicle</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Vehicle Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.vehicleName, { color: colors.foreground }]}>
            {vehicleName || vehicleDetails?.company + ' ' + vehicleDetails?.model}
          </Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Price:</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>
              Rs. {pricePerUnit} / {pricingType}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Available:</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>
              {availableVehicles} vehicles
            </Text>
          </View>
        </View>

        {/* Quantity */}
        <View style={styles.fieldWrapper}>
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Number of Vehicles</Text>
          <View style={styles.quantityContainer}>
            <TouchableOpacity
              style={[styles.quantityBtn, { borderColor: colors.border }]}
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              <Ionicons name="remove" size={20} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.quantityValue, { color: colors.foreground }]}>
              {quantity}
            </Text>
            <TouchableOpacity
              style={[styles.quantityBtn, { borderColor: colors.border }]}
              onPress={() => setQuantity(Math.min(availableVehicles, quantity + 1))}
              disabled={quantity >= availableVehicles}
            >
              <Ionicons name="add" size={20} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          {errors.quantity && (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.quantity}</Text>
          )}
        </View>

        {/* Rental Duration */}
        <View style={styles.fieldWrapper}>
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
            Rental Duration ({pricingType})
          </Text>
          <View style={styles.quantityContainer}>
            <TouchableOpacity
              style={[styles.quantityBtn, { borderColor: colors.border }]}
              onPress={() => setRentalDuration(Math.max(1, rentalDuration - 1))}
              disabled={rentalDuration <= 1}
            >
              <Ionicons name="remove" size={20} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.quantityValue, { color: colors.foreground }]}>
              {rentalDuration}
            </Text>
            <TouchableOpacity
              style={[styles.quantityBtn, { borderColor: colors.border }]}
              onPress={() => setRentalDuration(rentalDuration + 1)}
            >
              <Ionicons name="add" size={20} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          {errors.duration && (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.duration}</Text>
          )}
        </View>

        {/* Pick-up Date - Readonly display */}
        <TouchableOpacity
          style={[
            styles.datePicker,
            {
              borderColor: errors.pickUpDate ? colors.destructive : colors.border,
              backgroundColor: colors.card,
            },
          ]}
          onPress={() => setShowPickUpPicker(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="calendar-outline" size={22} color={colors.primary} />
          <View style={styles.dateContent}>
            <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Pick-up Date & Time</Text>
            <Text style={[styles.dateValue, { color: colors.foreground }]}>
              {formatDateTime(pickUpDate)}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={22} color={colors.mutedForeground} />
        </TouchableOpacity>
        {errors.pickUpDate && (
          <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.pickUpDate}</Text>
        )}

        {/* Return Date - Auto-calculated, read-only */}
        <View
          style={[
            styles.datePicker,
            {
              borderColor: colors.border,
              backgroundColor: colors.muted,
            },
          ]}
        >
          <Ionicons name="calendar-outline" size={22} color={colors.mutedForeground} />
          <View style={styles.dateContent}>
            <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Return Date & Time</Text>
            <Text style={[styles.dateValue, { color: colors.foreground }]}>
              {formatDateTime(returnDate)}
            </Text>
          </View>
          <View style={styles.autoBadge}>
            <Text style={[styles.autoBadgeText, { color: colors.primary }]}>Auto</Text>
          </View>
        </View>

        {/* Rental Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.summaryTitle, { color: colors.foreground }]}>Rental Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Duration:</Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {rentalDuration} {pricingType.toLowerCase()}
              {rentalDuration > 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Quantity:</Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {quantity} vehicle{quantity > 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Rate:</Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              Rs. {pricePerUnit} / {pricingType}
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryTotalLabel, { color: colors.foreground }]}>Total Cost:</Text>
            <Text style={[styles.summaryTotalValue, { color: colors.primary }]}>
              Rs. {totalCost.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Remarks */}
        <Input
          label="Remarks (Required)"
          value={remarks}
          onChangeText={setRemarks}
          placeholder="Any special requests or notes"
          multiline
          numberOfLines={3}
          style={styles.remarksInput}
        />

        {/* Submit Button */}
        <Button
          title="Proceed to Payment"
          onPress={handleSubmit}
          loading={loading}
          size="lg"
          disabled={loading || availableVehicles === 0}
        />
      </ScrollView>

      {/* Date Picker */}
      <DatePickerModal
        visible={showPickUpPicker}
        title="Select Pick-up Date & Time"
        value={pickUpDate}
        minDate={new Date()}
        onConfirm={(date) => {
          setPickUpDate(date);
        }}
        onClose={() => setShowPickUpPicker(false)}
        colors={colors}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, fontFamily: 'Inter_400Regular' },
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
    textAlign: 'center'
  },
  content: {
    padding: 16,
    gap: 16,
  },
  infoCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  vehicleName: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  infoValue: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  fieldWrapper: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  quantityBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    minWidth: 40,
    textAlign: 'center',
  },
  datePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 12,
  },
  dateContent: {
    flex: 1,
    gap: 2,
  },
  dateLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  dateValue: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  autoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  autoBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: -4,
  },
  remarksInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  summaryCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  summaryTotalValue: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
});