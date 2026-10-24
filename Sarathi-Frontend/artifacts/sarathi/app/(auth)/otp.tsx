import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDialog } from '@/context/DialogContext';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import Button from '@/components/Button';

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const dialog = useDialog();

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  async function handleVerify() {
    if (otp.length !== OTP_LENGTH) {
      dialog.alert('Invalid OTP', 'Please enter the complete 6-digit code');
      return;
    }
    setLoading(true);
    try {
      // OTP is verified on create-account step; just navigate forward
      router.push({ pathname: '/(auth)/create-account', params: { email, otp } });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Verification failed';
      dialog.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!email) return;
    setResending(true);
    try {
      await api.auth.initSignup(email);
      dialog.alert('Sent', 'A new OTP has been sent to your email');
      setOtp('');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to resend OTP';
      dialog.alert('Error', msg);
    } finally {
      setResending(false);
    }
  }

  const digits = otp.split('');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      <View style={[styles.content, { paddingBottom: botPad + 24 }]}>
        <View style={styles.titleBlock}>
          <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
            <Ionicons name="mail-open-outline" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Verify Email</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            We sent a 6-digit code to{'\n'}
            <Text style={{ color: colors.foreground, fontFamily: 'Inter_600SemiBold' }}>
              {email}
            </Text>
          </Text>
        </View>

        {/* Hidden text input */}
        <TextInput
          ref={inputRef}
          value={otp}
          /* Changed: Accepts all characters (alphanumeric) and respects exact casing */
          onChangeText={v => setOtp(v.slice(0, OTP_LENGTH))}
          keyboardType="default"
          maxLength={OTP_LENGTH}
          style={styles.hiddenInput}
          autoFocus
          autoCapitalize="none"
        />

        {/* OTP boxes */}
        <TouchableOpacity
          style={styles.otpRow}
          onPress={() => inputRef.current?.focus()}
          activeOpacity={1}
        >
          {Array.from({ length: OTP_LENGTH }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.otpBox,
                {
                  borderColor:
                    i === digits.length
                      ? colors.primary
                      : digits[i]
                      ? colors.primary + '60'
                      : colors.border,
                  backgroundColor: digits[i] ? colors.secondary : colors.card,
                },
              ]}
            >
              <Text style={[styles.otpDigit, { color: colors.foreground }]}>
                {digits[i] || ''}
              </Text>
            </View>
          ))}
        </TouchableOpacity>

        <Button
          title="Verify"
          onPress={handleVerify}
          disabled={otp.length !== OTP_LENGTH}
          loading={loading}
          size="lg"
          style={styles.verifyBtn}
        />

        <View style={styles.resendRow}>
          <Text style={[styles.resendText, { color: colors.mutedForeground }]}>
            Didn't receive the code?{' '}
          </Text>
          <TouchableOpacity onPress={handleResend} disabled={resending}>
            <Text style={[styles.resendLink, { color: colors.primary }]}>
              {resending ? 'Sending...' : 'Resend'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 28,
    justifyContent: 'center',
  },
  titleBlock: { alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold', letterSpacing: -0.5 },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpDigit: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
  },
  verifyBtn: {},
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  resendText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  resendLink: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});