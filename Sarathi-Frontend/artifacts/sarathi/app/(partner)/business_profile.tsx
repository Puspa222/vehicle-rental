import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useDialog } from '@/context/DialogContext';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

export default function PartnerProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { user, logout } = useAuth();
  const dialog = useDialog();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 84 : insets.bottom + 70;

  const { data: ownerDetail } = useQuery({
    queryKey: ['owner-me'],
    queryFn: () => api.owner.getMe(),
    retry: 1,
  });

  const { data: business } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.whoAmI.getMe(),
    retry: 1,
  });

  async function handleLogout() {
    await logout();
    router.replace('/(auth)/welcome');
  }

  const initials = (user?.full_name ?? 'U')
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.foreground }]}>{user?.full_name}</Text>
          <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
          <View style={[styles.roleBadge, { backgroundColor: colors.secondary }]}>
            <Ionicons name="storefront-outline" size={13} color={colors.primary} />
            <Text style={[styles.roleText, { color: colors.primary }]}>Business Owner</Text>
          </View>
        </View>

        {/* Business Info */}
        {business && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Business</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: business.business_details?.kyc_status === 'APPROVED' ? colors.successLight : colors.pendingLight }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: business.business_details?.kyc_status === 'APPROVED' ? colors.success : colors.pending }
                ]}>
                  {business.business_details?.kyc_status}
                </Text>
              </View>
            </View>
            <InfoRow icon="storefront-outline" label="Name" value={(business.business_details?.business_name) ? business.business_details.business_name : '—'} colors={colors} />
            <InfoRow icon="document-text-outline" label="PAN" value={(business.business_details?.pan_number) ? business.business_details.pan_number : '—'} colors={colors} />
            <InfoRow
              icon="location-outline"
              label="Location"
              value={`${business.business_details?.address?.local_body ?? ''}, ${business.business_details?.address?.district ?? ''}`}
              colors={colors}
            />
          </View>
        )}

        {/* Personal Info */}
        {ownerDetail && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Personal</Text>
            <InfoRow
              icon="person-outline"
              label="Name"
              value={`${ownerDetail.first_name} ${ownerDetail.middle_name ? ownerDetail.middle_name + ' ' : ''}${ownerDetail.last_name}`}
              colors={colors}
            />
            <InfoRow icon="call-outline" label="Contact" value={ownerDetail.contact_number1} colors={colors} />
            <InfoRow icon="location-outline" label="Address" value={ownerDetail.address} colors={colors} />
          </View>
        )}

        {/* KYC CTA if not done */}
        {!business?.business_details?.details_completed && (
          <TouchableOpacity
            style={[styles.kycCta, { backgroundColor: colors.accent + '18', borderColor: colors.accent + '50' }]}
            onPress={() => router.push('/(partner)/kyc-personal')}
          >
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.accent} />
            <Text style={[styles.kycCtaText, { color: colors.accent }]}>Complete KYC Verification</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.accent} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.kycCta, { backgroundColor: colors.accent + '18', borderColor: colors.accent + '50' }]}
          onPress={() => router.push('/(partner)/reviews')}
        >
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.accent} />
          <Text style={[styles.kycCtaText, { color: colors.accent }]}>Customer Reviews</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.accent} />
        </TouchableOpacity>

        {/* Sign out */}
        <TouchableOpacity
          style={[styles.logoutBtn, { borderColor: colors.destructive + '40' }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function InfoRow({ icon, label, value, colors }: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={16} color={colors.mutedForeground} style={styles.infoIcon} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.foreground }]}>{value || '—'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  content: { paddingHorizontal: 20, gap: 16 },
  avatarSection: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 26, fontFamily: 'Inter_700Bold' },
  userName: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  userEmail: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  roleText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  infoIcon: { marginTop: 2 },
  infoLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 1 },
  kycCta: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 12, borderWidth: 1 },
  kycCtaText: { flex: 1, fontSize: 14, fontFamily: 'Inter_500Medium' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, borderWidth: 1 },
  logoutText: { fontSize: 15, fontFamily: 'Inter_500Medium' },
});
