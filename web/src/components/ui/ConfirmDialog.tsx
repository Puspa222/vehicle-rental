import React, { useState } from 'react';
import { useUIStore } from '@/stores/uiStore';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ConfirmDialog() {
  const { confirmDialog, closeConfirm } = useUIStore();
  const [loading, setLoading] = useState(false);

  if (!confirmDialog) return null;

  const { open, title, message, confirmLabel, variant, onConfirm } = confirmDialog;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      closeConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={open} onClose={closeConfirm}>
      <div className="flex flex-col items-center text-center">
        <div
          className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center mb-4',
            variant === 'destructive' ? 'bg-danger-light/10' : 'bg-primary-500/10',
          )}
        >
          {variant === 'destructive' ? (
            <AlertTriangle className="w-6 h-6 text-danger" />
          ) : (
            <Info className="w-6 h-6 text-primary-500" />
          )}
        </div>
        
        <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-600 mb-6">{message}</p>

        <div className="flex items-center gap-3 w-full">
          <Button
            variant="ghost"
            onClick={closeConfirm}
            disabled={loading}
            className="flex-1 bg-slate-100 hover:bg-slate-200"
          >
            Cancel
          </Button>
          <Button
            variant={variant === 'destructive' ? 'danger' : 'primary'}
            onClick={handleConfirm}
            loading={loading}
            className="flex-1"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
