import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import VehicleCard from '@/components/VehicleCard';
import PickerModal from '@/components/PickerModal';
import { VEHICLE_TYPES, FUEL_TYPES, PRICING_TYPES } from '@/lib/types';
import type { Vehicle } from '@/lib/types';

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [fuelFilter, setFuelFilter] = useState('');
  const [pricingFilter, setPricingFilter] = useState('');
  const [activePicker, setActivePicker] = useState<'type' | 'fuel' | 'pricing' | null>(null);

  const params: Record<string, string> = {page: '1', limit: '20'};
  if (typeFilter) params['type'] = typeFilter;
  if (fuelFilter) params['fuel_type'] = fuelFilter;
  if (pricingFilter) params['pricing_type'] = pricingFilter;

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['vehicles-explore', typeFilter, fuelFilter, pricingFilter],
    queryFn: () => api.vehicles.list(params),
  });

  const allVehicles = data?.items ?? [];
  const vehicles = search.trim()
    ? allVehicles.filter(v =>
        `${v.company} ${v.model} ${v.type}`.toLowerCase().includes(search.toLowerCase()),
      )
    : allVehicles;

  const hasFilters = typeFilter || fuelFilter || pricingFilter;

  function clearFilters() {
    setTypeFilter('');
    setFuelFilter('');
    setPricingFilter('');
  }

  const renderItem = ({ item }: { item: Vehicle }) => (
    <VehicleCard
      vehicle={item}
      onPress={() =>
        item.business_id
          ? router.push({ pathname: '/(customer)/rental/[id]', params: { id: item.business_id } })
          : null
      }
    />
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Explore</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by brand, model, type..."
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        <FilterChip label={typeFilter || 'Type'} active={!!typeFilter} onPress={() => setActivePicker('type')} colors={colors} />
        <FilterChip label={fuelFilter || 'Fuel'} active={!!fuelFilter} onPress={() => setActivePicker('fuel')} colors={colors} />
        <FilterChip label={pricingFilter || 'Pricing'} active={!!pricingFilter} onPress={() => setActivePicker('pricing')} colors={colors} />
        {hasFilters && (
          <TouchableOpacity onPress={clearFilters} style={[styles.clearBtn, { borderColor: colors.destructive }]}>
            <Ionicons name="close" size={13} color={colors.destructive} />
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={vehicles}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: botPad }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={vehicles.length > 0}
          ListHeaderComponent={
            <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
              {vehicles.length} result{vehicles.length !== 1 ? 's' : ''}
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No results</Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                Try adjusting your search or filters
              </Text>
            </View>
          }
        />
      )}

      <PickerModal
        visible={activePicker === 'type'}
        title="Vehicle Type"
        options={[{ label: 'All Types', value: '' }, ...VEHICLE_TYPES.map(v => ({ label: v, value: v }))]}
        value={typeFilter}
        onSelect={v => setTypeFilter(v)}
        onClose={() => setActivePicker(null)}
        searchable={false}
      />
      <PickerModal
        visible={activePicker === 'fuel'}
        title="Fuel Type"
        options={[{ label: 'All Fuels', value: '' }, ...FUEL_TYPES.map(v => ({ label: v, value: v }))]}
        value={fuelFilter}
        onSelect={v => setFuelFilter(v)}
        onClose={() => setActivePicker(null)}
        searchable={false}
      />
      <PickerModal
        visible={activePicker === 'pricing'}
        title="Pricing Type"
        options={[{ label: 'All Pricing', value: '' }, ...PRICING_TYPES.map(v => ({ label: v, value: v }))]}
        value={pricingFilter}
        onSelect={v => setPricingFilter(v)}
        onClose={() => setActivePicker(null)}
        searchable={false}
      />
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
  colors,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, { color: active ? '#fff' : colors.mutedForeground }]}>
        {label}
      </Text>
      <Ionicons name="chevron-down" size={12} color={active ? '#fff' : colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  resultCount: { fontSize: 13, fontFamily: 'Inter_400Regular', marginBottom: 12, marginTop: 4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 60, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', paddingHorizontal: 40 },
});
