import React, { useState, useId } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showPasswordToggle?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      leftIcon,
      rightIcon,
      id,
      type = 'text',
      showPasswordToggle,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [showPassword, setShowPassword] = useState(false);

    const isPasswordInput = type === 'password';
    const hasPasswordToggle = showPasswordToggle ?? isPasswordInput;

    const computedType = hasPasswordToggle
      ? showPassword
        ? 'text'
        : 'password'
      : type;

    const effectiveRightIcon = rightIcon ?? (
      hasPasswordToggle ? (
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="text-slate-400 hover:text-slate-600 focus:outline-none focus:text-slate-600 transition-colors p-1 rounded-md flex items-center justify-center cursor-pointer"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Eye className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      ) : null
    );

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="form-label">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            type={computedType}
            className={cn(
              'form-input',
              {
                'pl-10': !!leftIcon,
                'pr-10': !!effectiveRightIcon,
                'error': !!error,
              },
              className,
            )}
            {...props}
          />
          {effectiveRightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
              {effectiveRightIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="form-error">
            <AlertCircle className="w-3.5 h-3.5" />
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
