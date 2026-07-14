import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import VehicleCard from '@/components/VehicleCard';
import type { Vehicle } from '@/lib/types';

const VEHICLE_CATEGORIES = ['All', 'Car', 'Motorcycle', 'Van', 'Bus', 'Bicycle'];

export default function CustomerHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { user } = useAuth();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  const [category, setCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const params: Record<string, string> = {page :"1", limit: "20"};
  if (category !== 'All') params['type'] = category;

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['vehicles-all', category],
    queryFn: () => api.vehicles.list(params),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const vehicles = data?.items ?? [];

  const renderItem = ({ item }: { item: Vehicle }) => (
    <VehicleCard
      vehicle={item}
      onPress={() =>
        item.business_id
          ? router.push({
              pathname: '/(customer)/rental/[id]',
              params: { id: item.business_id },
            })
          : null
      }
    />
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.location}>
            <Ionicons name="location-sharp" size={13} color="rgba(255,255,255,0.8)" /> Nepal
          </Text>
          <Text style={styles.greeting}>
            Hello, {user?.full_name?.split(' ')[0] ?? 'there'}
          </Text>
        </View>
        <View style={[styles.avatarSmall, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Text style={styles.avatarText}>
            {(user?.full_name ?? 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Search bar */}
      <View style={[styles.searchWrap, { backgroundColor: colors.primary }]}>
        <TouchableOpacity
          style={[styles.searchBar, { backgroundColor: '#fff' }]}
          onPress={() => router.push('/(customer)/explore')}
          activeOpacity={0.9}
        >
          <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
          <Text style={[styles.searchPlaceholder, { color: colors.mutedForeground }]}>
            Search vehicles, rentals...
          </Text>
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={[styles.catWrap, { borderBottomColor: colors.border }]}>
        <FlatList
          horizontal
          data={VEHICLE_CATEGORIES}
          keyExtractor={v => v}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.catChip,
                {
                  backgroundColor: category === item ? colors.primary : colors.card,
                  borderColor: category === item ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setCategory(item)}
            >
              <Text
                style={[
                  styles.catText,
                  { color: category === item ? '#fff' : colors.mutedForeground },
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListHeaderComponent={
            <Text style={[styles.listHeader, { color: colors.foreground }]}>
              {vehicles.length} {category === 'All' ? 'vehicles' : category + 's'} available
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="car-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No vehicles found</Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                Try a different category or check back later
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
  location: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontFamily: 'Inter_400Regular' },
  greeting: { color: '#fff', fontSize: 20, fontFamily: 'Inter_700Bold', marginTop: 2 },
  avatarSmall: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
  searchWrap: { paddingHorizontal: 20, paddingBottom: 16 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchPlaceholder: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  catWrap: { borderBottomWidth: StyleSheet.hairlineWidth },
  catList: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  catText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  listHeader: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#6B7280', marginBottom: 12, marginTop: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', paddingHorizontal: 40 },
});
