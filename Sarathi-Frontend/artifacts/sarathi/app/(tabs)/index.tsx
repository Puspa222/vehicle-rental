import { useEffect } from 'react';
import { useRouter } from 'expo-router';

// This tab is replaced by the (auth)/(partner)/(customer) routing system.
// Redirect immediately so no one lands here.
export default function TabsIndex() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/');
  }, []);
  return null;
}
