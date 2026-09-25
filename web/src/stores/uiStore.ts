import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
}

export interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant: 'default' | 'destructive';
  onConfirm: () => void | Promise<void>;
}

interface UIState {
  toasts: Toast[];
  confirmDialog: ConfirmDialogState | null;
  sidebarOpen: boolean;

  addToast: (message: string, variant?: ToastVariant) => void;
  removeToast: (id: string) => void;

  openConfirm: (state: Omit<ConfirmDialogState, 'open'>) => void;
  closeConfirm: () => void;

  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  toasts: [],
  confirmDialog: null,
  sidebarOpen: false,

  addToast: (message, variant = 'info') => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { id, message, variant }] }));
    setTimeout(() => get().removeToast(id), 4000);
  },

  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  openConfirm: (state) =>
    set({ confirmDialog: { ...state, open: true } }),

  closeConfirm: () => set({ confirmDialog: null }),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
