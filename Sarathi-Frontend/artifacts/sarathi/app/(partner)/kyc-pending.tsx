import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import Button from '@/components/Button';

export default function KycPendingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { paddingTop: topPad + 40, paddingBottom: botPad + 32 }]}>
        <View style={[styles.iconWrap, { backgroundColor: colors.pendingLight }]}>
          <Ionicons name="hourglass-outline" size={52} color={colors.pending} />
        </View>

        <View style={styles.textBlock}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Application Submitted
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Our team is reviewing your documents. This typically takes 1–2 business days.
          </Text>
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { icon: 'mail-outline' as const, text: "You'll receive an email once verified" },
            { icon: 'shield-checkmark-outline' as const, text: 'Keep your documents ready for review' },
            { icon: 'car-outline' as const, text: 'Vehicle listing unlocks after approval' },
          ].map(({ icon, text }, i) => (
            <View key={i} style={styles.infoRow}>
              <Ionicons name={icon} size={18} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>{text}</Text>
            </View>
          ))}
        </View>

        <Button
          title="Go to Home"
          onPress={() => router.replace('/(partner)')}
          size="lg"
          style={styles.homeBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  iconWrap: {
    width: 100,
    height: 100,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: { alignItems: 'center', gap: 10 },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold', textAlign: 'center', letterSpacing: -0.3 },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 22 },
  infoCard: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoText: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  homeBtn: { width: '100%' },
});
