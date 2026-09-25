import { useAuthStore } from '@/stores/authStore';

export function useAuth() {
  const { user, token, isLoading, login, logout, updateUser, setLoading } = useAuthStore();
  return { user, token, isLoading, login, logout, updateUser, setLoading };
}
