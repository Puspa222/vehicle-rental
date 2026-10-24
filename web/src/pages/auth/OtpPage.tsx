import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/useToast';

export function OtpPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const roleParam = searchParams.get('role');
  
  const navigate = useNavigate();
  const { error: toastError, success } = useToast();
  
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      toastError('Please enter a valid OTP');
      return;
    }
    navigate(`/create-account?email=${encodeURIComponent(email)}&role=${roleParam}&otp=${otp}`);
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await api.auth.initSignup(email);
      success('OTP resent to your email');
    } catch (e: any) {
      toastError(e.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Verify Email</h1>
        <p className="text-slate-600">
          We've sent a code to <span className="font-medium text-slate-800">{email}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Verification Code"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          maxLength={6}
          className="text-center text-lg tracking-widest"
        />

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          Verify Code
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-600">
        Didn't receive the code?{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="font-medium text-primary-400 hover:text-primary-300 disabled:opacity-50"
        >
          Resend
        </button>
      </div>
    </div>
  );
}
