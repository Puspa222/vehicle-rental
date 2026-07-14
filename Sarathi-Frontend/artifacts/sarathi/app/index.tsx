import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

export default function Index() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const colors = useColors();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/(auth)/welcome');
    } else if (user.role === 'BUSINESS_OWNER') {
      router.replace('/(partner)');
    } else {
      router.replace('/(customer)');
    }
  }, [user, isLoading]);

  return (
    <View style={[styles.container, { backgroundColor: colors.primary, paddingTop: Platform.OS === 'web' ? 67 : 0 }]}>
      <ActivityIndicator color="#fff" size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
