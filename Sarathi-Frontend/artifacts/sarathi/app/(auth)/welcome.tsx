import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@/hooks/useColors';
import Button from '@/components/Button';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      {/* Top branding section */}
      <View style={[styles.hero, { paddingTop: topPad + 40 }]}>
        <View style={styles.logoWrap}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.appName}>Sarathi</Text>
        <Text style={styles.tagline}>Nepal's Vehicle Rental Marketplace</Text>
      </View>

      {/* Bottom card */}
      <View style={[styles.card, { paddingBottom: botPad + 20 }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          Welcome back
        </Text>
        <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
          Sign in to continue or create a new account
        </Text>

        <View style={styles.actions}>
          <Button
            title="Sign In"
            onPress={() => router.push('/(auth)/login')}
            variant="primary"
            size="lg"
            style={styles.btn}
          />
          <Button
            title="Create Account"
            onPress={() => router.push('/(auth)/signup')}
            variant="outline"
            size="lg"
            style={styles.btn}
          />
        </View>

        <View style={styles.roleHints}>
          <RoleHint
            icon="storefront-outline"
            title="Business Owner"
            desc="List your vehicles & earn"
            color={colors.accent}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <RoleHint
            icon="car-outline"
            title="Customer"
            desc="Rent vehicles near you"
            color={colors.primary}
          />
        </View>
      </View>
    </View>
  );
}

function RoleHint({
  icon,
  title,
  desc,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  color: string;
}) {
  return (
    <View style={styles.roleItem}>
      <View style={[styles.roleIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleTitle}>{title}</Text>
        <Text style={styles.roleDesc}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  logoWrap: {
    width: 80,
    height: 80,
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  logo: {
    width: 80,
    height: 80,
  },
  appName: {
    fontSize: 38,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    gap: 16,
  },
  cardTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  cardSub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginTop: -8,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
  btn: {
    width: '100%',
  },
  roleHints: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    gap: 12,
  },
  roleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roleIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#0D1A0F',
  },
  roleDesc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#6B7280',
  },
  divider: {
    height: 1,
  },
});
