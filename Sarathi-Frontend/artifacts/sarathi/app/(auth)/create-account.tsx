import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useDialog } from '@/context/DialogContext';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import Button from '@/components/Button';
import Input from '@/components/Input';

type Role = 'BUSINESS_OWNER' | 'CUSTOMER';

export default function CreateAccountScreen() {
  const router = useRouter();
  const { email, otp } = useLocalSearchParams<{ email: string; otp: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { login } = useAuth();
  const dialog = useDialog();

  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<Role>('CUSTOMER');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  function validate() {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Full name is required';
    if (password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleCreate() {
    if (!validate()) return;
    setLoading(true);
    try {
      await api.auth.createUser({
        email: email!,
        full_name: fullName.trim(),
        otp: otp!,
        password,
        role,
      });
      // Auto login
      const loginRes = await api.auth.login(email!, password);
      await login(
        {
          id: loginRes.id,
          email: loginRes.email,
          full_name: loginRes.full_name,
          role: loginRes.role as Role,
          is_verified: loginRes.is_verified,
          created_at: loginRes.created_at,
          updated_at: loginRes.updated_at,
        },
        loginRes.access_token,
      );
      if (role === 'BUSINESS_OWNER') {
        router.replace('/(partner)');
      } else {
        router.replace('/(customer)');
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Account creation failed';
      dialog.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleBlock}>
          <Text style={[styles.title, { color: colors.foreground }]}>Almost There</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Set up your profile to continue
          </Text>
        </View>

        {/* Role Selection */}
        <View style={styles.roleSection}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>I am a</Text>
          <View style={styles.roleRow}>
            <RoleCard
              icon="storefront-outline"
              title="Business Owner"
              desc="I provide rental vehicles"
              selected={role === 'BUSINESS_OWNER'}
              onPress={() => setRole('BUSINESS_OWNER')}
              colors={colors}
            />
            <RoleCard
              icon="person-outline"
              title="Customer"
              desc="I want to rent a vehicle"
              selected={role === 'CUSTOMER'}
              onPress={() => setRole('CUSTOMER')}
              colors={colors}
            />
          </View>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            value={fullName}
            onChangeText={setFullName}
            leftIcon="person-outline"
            placeholder="Your full name"
            error={errors.fullName}
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            leftIcon="lock-closed-outline"
            placeholder="Min. 6 characters"
            error={errors.password}
          />
          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            leftIcon="lock-closed-outline"
            placeholder="Repeat your password"
            error={errors.confirmPassword}
          />
        </View>

        <Button
          title="Create Account"
          onPress={handleCreate}
          loading={loading}
          size="lg"
        />
      </ScrollView>
    </View>
  );
}

function RoleCard({
  icon,
  title,
  desc,
  selected,
  onPress,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  selected: boolean;
  onPress: () => void;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.roleCard,
        {
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: selected ? colors.primary + '0D' : colors.card,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons
        name={icon}
        size={26}
        color={selected ? colors.primary : colors.mutedForeground}
      />
      <Text
        style={[
          styles.roleCardTitle,
          { color: selected ? colors.primary : colors.foreground },
        ]}
      >
        {title}
      </Text>
      <Text style={[styles.roleCardDesc, { color: colors.mutedForeground }]}>
        {desc}
      </Text>
      {selected && (
        <View style={[styles.checkBadge, { backgroundColor: colors.primary }]}>
          <Ionicons name="checkmark" size={12} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 8 },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  content: { paddingHorizontal: 24, gap: 24 },
  titleBlock: { gap: 6, marginTop: 8 },
  title: { fontSize: 28, fontFamily: 'Inter_700Bold', letterSpacing: -0.5 },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular' },
  roleSection: { gap: 10 },
  sectionLabel: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 2,
    gap: 4,
    position: 'relative',
  },
  roleCardTitle: { fontSize: 13, fontFamily: 'Inter_600SemiBold', marginTop: 4 },
  roleCardDesc: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: { gap: 16 },
});
