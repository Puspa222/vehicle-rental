import React, { useState } from 'react';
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
import ReviewSection from '@/components/ReviewSection';

const PAGE_SIZE = 10;

export default function RentalDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const [page, setPage] = useState(1);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const { data: business, isLoading: bizLoading } = useQuery({
    queryKey: ['business', id],
    queryFn: () => api.business.getById(id!),
    enabled: !!id,
  });

  const {
    data: vehiclesData,
    isLoading: vehLoading,
    isFetching,
  } = useQuery({
    queryKey: ['vehicles-rental', id, page],
    queryFn: () =>
      api.vehicles.list({
        business_id: id!,
        page: `${page}`,
        limit: `${PAGE_SIZE}`,
      }),
    enabled: !!id,
  });

  const vehicles = vehiclesData?.items ?? [];
  const hasNext = vehiclesData?.has_next ?? false;
  const hasBefore = page > 1;

  const handleBookNow = (vehicle: any) => {
    router.push({
      pathname: '/(subpage)/book/[vehicleId]',
      params: {
        vehicleId: vehicle.id,
        vehicleName: `${vehicle.company} ${vehicle.model}`,
        pricePerUnit: String(vehicle.amount),
        pricingType: vehicle.pricing_type,
        available: String(vehicle.available_number),
      },
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: botPad + 24 }}
      >
        {/* Hero */}
        <View style={styles.hero}>
          {business?.business_photo ? (
            <Image
              source={{ uri: business.business_photo }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.heroPlaceholder,
                { backgroundColor: colors.primary },
              ]}
            >
              <Ionicons
                name="storefront-outline"
                size={56}
                color="rgba(255,255,255,0.6)"
              />
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.backBtn,
              {
                top: topPad + 8,
                backgroundColor: 'rgba(0,0,0,0.45)',
              },
            ]}
            onPress={() => router.push("/")}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {bizLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <View style={styles.content}>
            {/* Business info */}
            <View style={styles.bizBlock}>
              <Text
                style={[
                  styles.bizName,
                  { color: colors.foreground },
                ]}
              >
                {business?.business_name}
              </Text>

              <View style={styles.metaRow}>
                <Ionicons
                  name="location-outline"
                  size={15}
                  color={colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {business?.address?.tole},{' '}
                  {business?.address?.local_body},{' '}
                  {business?.address?.district}
                </Text>
              </View>

              {/* <View style={styles.metaRow}>
                <Ionicons
                  name="document-text-outline"
                  size={15}
                  color={colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  PAN: {business?.pan_number}
                </Text>
              </View> */}

              <View
                style={[
                  styles.verifiedBadge,
                  { backgroundColor: colors.successLight },
                ]}
              >
                <Ionicons
                  name="shield-checkmark"
                  size={14}
                  color={colors.success}
                />
                <Text
                  style={[
                    styles.verifiedText,
                    { color: colors.success },
                  ]}
                >
                  Verified by Sarathi
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.divider,
                { backgroundColor: colors.border },
              ]}
            />

            {/* Vehicles */}
            <View style={styles.vehiclesSection}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.foreground },
                ]}
              >
                Available Vehicles
              </Text>

              {vehLoading && page === 1 ? (
                <ActivityIndicator color={colors.primary} />
              ) : vehicles.length === 0 ? (
                <View style={styles.emptyVeh}>
                  <Ionicons
                    name="car-outline"
                    size={32}
                    color={colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.emptyVehText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    No vehicles listed yet
                  </Text>
                </View>
              ) : (
                <>
                  {vehicles.map(vehicle => (
                    <View key={vehicle.id} style={styles.vehicleWrapper}>
                      <VehicleCard vehicle={vehicle} />
                      
                      {vehicle.available_number > 0 ? (
                        <TouchableOpacity
                          style={[
                            styles.bookBtn,
                            { backgroundColor: colors.primary },
                          ]}
                          onPress={() => handleBookNow(vehicle)}
                        >
                          <Ionicons name="calendar-outline" size={16} color="#fff" />
                          <Text style={styles.bookBtnText}>Book Now</Text>
                        </TouchableOpacity>
                      ) : (
                        <View style={[styles.unavailableRow, { backgroundColor: colors.muted }]}>
                          <Text style={[styles.unavailableText, { color: colors.mutedForeground }]}>
                            Not available right now
                          </Text>
                        </View>
                      )}
                    </View>
                  ))}

                  {isFetching && (
                    <ActivityIndicator
                      style={{ marginTop: 12 }}
                      color={colors.primary}
                    />
                  )}

                  <View style={styles.pagination}>
                    <TouchableOpacity
                      disabled={!hasBefore || isFetching}
                      onPress={() =>
                        setPage(prev => Math.max(1, prev - 1))
                      }
                      style={[
                        styles.pageButton,
                        {
                          backgroundColor: hasBefore
                            ? colors.primary
                            : colors.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name="chevron-back"
                        size={18}
                        color="#fff"
                      />
                      <Text style={styles.pageButtonText}>
                        Previous
                      </Text>
                    </TouchableOpacity>

                    <Text
                      style={[
                        styles.pageNumber,
                        { color: colors.foreground },
                      ]}
                    >
                      Page {page}
                    </Text>

                    <TouchableOpacity
                      disabled={!hasNext || isFetching}
                      onPress={() =>
                        setPage(prev => prev + 1)
                      }
                      style={[
                        styles.pageButton,
                        {
                          backgroundColor: hasNext
                            ? colors.primary
                            : colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.pageButtonText}>
                        Next
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#fff"
                      />
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>

            <View
              style={[
                styles.divider,
                { backgroundColor: colors.border },
              ]}
            />

            {/* Ratings & Reviews */}
            {id ? <ReviewSection businessId={id} /> : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  hero: { position: 'relative' },

  heroImage: {
    width: '100%',
    height: 260,
  },

  heroPlaceholder: {
    width: '100%',
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backBtn: {
    position: 'absolute',
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  center: {
    padding: 40,
    alignItems: 'center',
  },

  content: {
    padding: 20,
    gap: 16,
  },

  bizBlock: {
    gap: 10,
  },

  bizName: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },

  metaText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },

  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },

  verifiedText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },

  divider: {
    height: 1,
  },

  vehiclesSection: {
    gap: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
  },

  emptyVeh: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 24,
  },

  emptyVehText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },

  vehicleWrapper: {
    marginBottom: 8,
  },

  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: -4,
    marginBottom: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },

  bookBtnText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },

  unavailableRow: {
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: -4,
    marginBottom: 8,
    borderRadius: 10,
  },

  unavailableText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },

  pageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },

  pageButtonText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },

  pageNumber: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});