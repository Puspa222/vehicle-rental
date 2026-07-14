import { Stack } from 'expo-router';

// Minimal pass-through layout for the legacy (tabs) group.
// Real navigation lives in (auth), (partner), and (customer).
export default function TabsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
