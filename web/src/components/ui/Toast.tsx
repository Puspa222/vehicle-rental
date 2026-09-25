import React from 'react';
import { useUIStore } from '@/stores/uiStore';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ToastContainer() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onClose }: { toast: any; onClose: () => void }) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-success" />,
    error: <AlertCircle className="w-5 h-5 text-danger" />,
    warning: <AlertTriangle className="w-5 h-5 text-warning" />,
    info: <Info className="w-5 h-5 text-primary-400" />,
  };

  const borders = {
    success: 'border-success/30',
    error: 'border-danger/30',
    warning: 'border-warning/30',
    info: 'border-primary-500/30',
  };

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 bg-white border rounded-xl shadow-glass pointer-events-auto animate-slide-up',
        borders[toast.variant as keyof typeof borders],
      )}
    >
      {icons[toast.variant as keyof typeof icons]}
      <p className="flex-1 text-sm font-medium text-slate-800">{toast.message}</p>
      <button
        onClick={onClose}
        className="text-slate-600 hover:text-slate-900 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
