import { useUIStore, ToastVariant } from '@/stores/uiStore';

export function useToast() {
  const addToast = useUIStore((s) => s.addToast);

  return {
    toast: (message: string, variant: ToastVariant = 'info') => addToast(message, variant),
    success: (message: string) => addToast(message, 'success'),
    error: (message: string) => addToast(message, 'error'),
    warning: (message: string) => addToast(message, 'warning'),
    info: (message: string) => addToast(message, 'info'),
  };
}
