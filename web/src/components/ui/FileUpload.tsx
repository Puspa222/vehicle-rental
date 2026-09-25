import React, { useRef, useState } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

interface FileUploadProps {
  label: string;
  value: string | string[]; // URL(s)
  onChange: (file: File | File[]) => Promise<void>;
  multiple?: boolean;
  maxFiles?: number;
  error?: string;
  loading?: boolean;
  onRemove?: (index?: number) => void;
}

export function FileUpload({
  label,
  value,
  onChange,
  multiple = false,
  maxFiles = 5,
  error,
  loading = false,
  onRemove,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const values = Array.isArray(value) ? value : value ? [value] : [];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      if (multiple) {
        await onChange(Array.from(e.target.files));
      } else {
        await onChange(e.target.files[0]);
      }
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (multiple) {
        await onChange(Array.from(e.dataTransfer.files));
      } else {
        await onChange(e.dataTransfer.files[0]);
      }
    }
  };

  return (
    <div className="w-full">
      <span className="form-label">{label}</span>
      
      {values.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-3">
          {values.map((url, i) => (
            <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300">
              <img src={url} alt={`Upload ${i}`} className="w-full h-full object-cover" />
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(multiple ? i : undefined)}
                  className="absolute top-1 right-1 bg-danger text-white p-1 rounded-full opacity-80 hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {(!multiple && values.length === 0) || (multiple && values.length < maxFiles) ? (
        <div
          className={cn(
            'relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-colors cursor-pointer',
            dragActive ? 'border-primary-500 bg-primary-500/10' : 'border-slate-300 bg-slate-100/50 hover:bg-slate-100',
            error && 'border-danger',
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple={multiple}
            className="hidden"
            onChange={handleFileChange}
            disabled={loading}
          />
          {loading ? (
            <Spinner />
          ) : (
            <>
              <UploadCloud className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-sm text-slate-700 font-medium">Click or drag to upload</p>
              <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 5MB</p>
            </>
          )}
        </div>
      ) : null}
      
      {error && <p className="form-error mt-2">{error}</p>}
    </div>
  );
}
