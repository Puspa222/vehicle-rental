import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import RentalCard from '@/components/RentalCard';
import PickerModal from '@/components/PickerModal';
import type { BusinessDetail, Province, District, LocalBody } from '@/lib/types';

type PickerKind = 'province' | 'district' | 'localBody' | null;

export default function RentalsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  // ── search ─────────────────────────────────────────────────────────────────
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setActiveSearch(searchInput.trim()), 500);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchInput]);

  // ── location filter state ──────────────────────────────────────────────────
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [selectedLocalBody, setSelectedLocalBody] = useState<LocalBody | null>(null);
  const [activePicker, setActivePicker] = useState<PickerKind>(null);
  const [refreshing, setRefreshing] = useState(false);

  // ── location data queries ──────────────────────────────────────────────────
  const { data: provincesData } = useQuery({
    queryKey: ['provinces'],
    queryFn: api.location.provinces,
    staleTime: 10 * 60 * 1000,
  });

  const { data: districtsData } = useQuery({
    queryKey: ['districts', selectedProvince?.province_id],
    queryFn: () => api.location.districts(selectedProvince!.province_id),
    enabled: !!selectedProvince,
    staleTime: 10 * 60 * 1000,
  });

  const { data: localBodiesData } = useQuery({
    queryKey: ['local-bodies', selectedDistrict?.district_id],
    queryFn: () => api.location.localBodies(selectedDistrict!.district_id),
    enabled: !!selectedDistrict,
    staleTime: 10 * 60 * 1000,
  });

  // ── business list query ────────────────────────────────────────────────────
  const queryParams: Record<string, string> = {
    page: '1',
    limit: '30',
    kyc_status: 'APPROVED',
    details_completed: 'TRUE',
  };
  if (activeSearch) queryParams.business_name = activeSearch;
  if (selectedProvince) queryParams.province = selectedProvince.english_name;
  if (selectedDistrict) queryParams.district = selectedDistrict.english_name;
  if (selectedLocalBody) queryParams.local_body = selectedLocalBody.english_name;

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['rentals', activeSearch, selectedProvince?.province_id, selectedDistrict?.district_id, selectedLocalBody?.localbody_id],
    queryFn: () => api.business.list(queryParams),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const businesses = data?.items ?? [];
  const hasFilters = !!(activeSearch || selectedProvince || selectedDistrict || selectedLocalBody);

  function clearFilters() {
    setSearchInput('');
    setActiveSearch('');
    setSelectedProvince(null);
    setSelectedDistrict(null);
    setSelectedLocalBody(null);
  }

  // ── picker option builders ─────────────────────────────────────────────────
  const provinceOptions = (provincesData?.items ?? []).map(p => ({
    label: p.english_name,
    value: p.province_id,
  }));

  const districtOptions = (districtsData?.items ?? []).map(d => ({
    label: d.english_name,
    value: d.district_id,
  }));

  const localBodyOptions = (localBodiesData?.items ?? []).map(l => ({
    label: l.english_name,
    value: l.localbody_id,
  }));

  // ── render ─────────────────────────────────────────────────────────────────
  const renderItem = ({ item }: { item: BusinessDetail }) => (
    <RentalCard
      business={item}
      onPress={() =>
        item.id
          ? router.push({ pathname: '/(subpage)/rental/[id]', params: { id: item.id } })
          : null
      }
    />
  );

  const locationLabel = selectedLocalBody
    ? selectedLocalBody.english_name
    : selectedDistrict
    ? selectedDistrict.english_name
    : selectedProvince
    ? selectedProvince.english_name
    : null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Rentals</Text>
        {data && (
          <Text style={[styles.count, { color: colors.mutedForeground }]}>
            {data.total} listing{data.total !== 1 ? 's' : ''}
          </Text>
        )}
      </View>

      {/* Search bar */}
      <View style={[styles.searchBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          value={searchInput}
          onChangeText={setSearchInput}
          placeholder="Search rental businesses..."
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="search"
          onSubmitEditing={() => setActiveSearch(searchInput.trim())}
        />
        {searchInput.length > 0 && (
          <TouchableOpacity onPress={() => { setSearchInput(''); setActiveSearch(''); }}>
            <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {/* Location filter row */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[
            styles.locationChip,
            {
              backgroundColor: locationLabel ? colors.primary : colors.card,
              borderColor: locationLabel ? colors.primary : colors.border,
            },
          ]}
          onPress={() => setActivePicker('province')}
        >
          <Ionicons
            name="location-outline"
            size={14}
            color={locationLabel ? '#fff' : colors.mutedForeground}
          />
          <Text
            style={[styles.chipText, { color: locationLabel ? '#fff' : colors.mutedForeground }]}
            numberOfLines={1}
          >
            {locationLabel ?? 'Location'}
          </Text>
          <Ionicons
            name="chevron-down"
            size={12}
            color={locationLabel ? '#fff' : colors.mutedForeground}
          />
        </TouchableOpacity>

        {selectedProvince && (
          <TouchableOpacity
            style={[
              styles.subChip,
              {
                backgroundColor: selectedDistrict ? colors.primary : colors.card,
                borderColor: selectedDistrict ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setActivePicker('district')}
          >
            <Text style={[styles.chipText, { color: selectedDistrict ? '#fff' : colors.mutedForeground }]}>
              {selectedDistrict ? selectedDistrict.english_name : 'District'}
            </Text>
            <Ionicons name="chevron-down" size={12} color={selectedDistrict ? '#fff' : colors.mutedForeground} />
          </TouchableOpacity>
        )}

        {selectedDistrict && (
          <TouchableOpacity
            style={[
              styles.subChip,
              {
                backgroundColor: selectedLocalBody ? colors.primary : colors.card,
                borderColor: selectedLocalBody ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setActivePicker('localBody')}
          >
            <Text style={[styles.chipText, { color: selectedLocalBody ? '#fff' : colors.mutedForeground }]}>
              {selectedLocalBody ? selectedLocalBody.english_name : 'Area'}
            </Text>
            <Ionicons name="chevron-down" size={12} color={selectedLocalBody ? '#fff' : colors.mutedForeground} />
          </TouchableOpacity>
        )}

        {hasFilters && (
          <TouchableOpacity
            onPress={clearFilters}
            style={[styles.clearBtn, { borderColor: colors.destructive }]}
          >
            <Ionicons name="close" size={13} color={colors.destructive} />
          </TouchableOpacity>
        )}
      </View>

      {/* Active location breadcrumb */}
      {(selectedProvince || selectedDistrict || selectedLocalBody) && (
        <View style={styles.breadcrumb}>
          <Ionicons name="navigate-outline" size={13} color={colors.mutedForeground} />
          <Text style={[styles.breadcrumbText, { color: colors.mutedForeground }]} numberOfLines={1}>
            {[
              selectedProvince?.english_name,
              selectedDistrict?.english_name,
              selectedLocalBody?.english_name,
            ]
              .filter(Boolean)
              .join(' › ')}
          </Text>
        </View>
      )}

      {/* List */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={businesses}
          keyExtractor={item => item.id ?? item.business_name}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: botPad }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="storefront-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                {hasFilters ? 'No results found' : 'No rentals yet'}
              </Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                {hasFilters
                  ? 'Try adjusting your search or location filter'
                  : 'Rental businesses will appear here once approved'}
              </Text>
              {hasFilters && (
                <TouchableOpacity
                  onPress={clearFilters}
                  style={[styles.clearAllBtn, { borderColor: colors.primary }]}
                >
                  <Text style={[styles.clearAllText, { color: colors.primary }]}>Clear filters</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Province picker */}
      <PickerModal
        visible={activePicker === 'province'}
        title="Select Province"
        options={[{ label: 'All Provinces', value: '' }, ...provinceOptions]}
        value={selectedProvince?.province_id ?? ''}
        onSelect={v => {
          if (!v) {
            setSelectedProvince(null);
            setSelectedDistrict(null);
            setSelectedLocalBody(null);
          } else {
            const prov = (provincesData?.items ?? []).find(p => p.province_id === v) ?? null;
            setSelectedProvince(prov);
            setSelectedDistrict(null);
            setSelectedLocalBody(null);
          }
          setActivePicker(null);
        }}
        onClose={() => setActivePicker(null)}
        searchable
      />

      {/* District picker */}
      <PickerModal
        visible={activePicker === 'district'}
        title={`Districts in ${selectedProvince?.english_name ?? ''}`}
        options={[{ label: 'All Districts', value: '' }, ...districtOptions]}
        value={selectedDistrict?.district_id ?? ''}
        onSelect={v => {
          if (!v) {
            setSelectedDistrict(null);
            setSelectedLocalBody(null);
          } else {
            const dist = (districtsData?.items ?? []).find(d => d.district_id === v) ?? null;
            setSelectedDistrict(dist);
            setSelectedLocalBody(null);
          }
          setActivePicker(null);
        }}
        onClose={() => setActivePicker(null)}
        searchable
      />

      {/* Local body picker */}
      <PickerModal
        visible={activePicker === 'localBody'}
        title={`Areas in ${selectedDistrict?.english_name ?? ''}`}
        options={[{ label: 'All Areas', value: '' }, ...localBodyOptions]}
        value={selectedLocalBody?.localbody_id ?? ''}
        onSelect={v => {
          if (!v) {
            setSelectedLocalBody(null);
          } else {
            const lb = (localBodiesData?.items ?? []).find(l => l.localbody_id === v) ?? null;
            setSelectedLocalBody(lb);
          }
          setActivePicker(null);
        }}
        onClose={() => setActivePicker(null)}
        searchable
      />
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
    paddingBottom: 12,
  },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  count: { fontSize: 13, fontFamily: 'Inter_400Regular' },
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 6,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    maxWidth: 160,
  },
  subChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    maxWidth: 120,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_500Medium', flexShrink: 1 },
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  breadcrumbText: { fontSize: 12, fontFamily: 'Inter_400Regular', flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 80, alignItems: 'center', gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', paddingHorizontal: 40 },
  clearAllBtn: {
    marginTop: 4,
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  clearAllText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
});
