import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 bg-black/28 backdrop-blur-[3px] flex items-center justify-center z-[1000] animate-fadeIn"
    onClick={onClose}
  >
    <div
      className="w-full max-w-[580px] max-h-[90vh] overflow-y-auto bg-surface-card border border-border rounded-card shadow-card p-6 animate-slideUp"
      onClick={e => e.stopPropagation()}
    >
      <div className="flex items-center justify-between pb-3.5 border-b border-border mb-5">
        <h4 className="text-lg font-bold">{title}</h4>
        <button
          className="bg-transparent border border-border rounded-xs w-8 h-8 flex items-center justify-center text-txt-secondary cursor-pointer transition-all duration-fast hover:bg-danger-light hover:text-danger hover:border-danger"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>
      </div>
      {children}
    </div>
  </div>
);
