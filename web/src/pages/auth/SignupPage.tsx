import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { GoogleLoginButton } from '@/components/ui/GoogleLoginButton';
import { Mail } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/useToast';

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type SignupForm = z.infer<typeof signupSchema>;

export function SignupPage() {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const roleDisplay = roleParam === 'partner' ? 'Partner' : 'Customer';
  
  const navigate = useNavigate();
  const { error: toastError, success } = useToast();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupForm) => {
    setLoading(true);
    try {
      await api.auth.initSignup(data.email);
      success('OTP sent to your email');
      navigate(`/otp?email=${encodeURIComponent(data.email)}&role=${roleParam || 'customer'}`);
    } catch (e: any) {
      toastError(e.message || 'Failed to initialize signup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Create Account</h1>
        <p className="text-slate-600">Join as a {roleDisplay}</p>
      </div>

      {/* Google OAuth */}
      <GoogleLoginButton className="mb-5" role={roleParam || 'customer'} text="Sign up with Google" />

      {/* Divider */}
      <div className="relative mb-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-3 bg-white/80 text-slate-500">or sign up with email</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email Address"
          placeholder="you@example.com"
          leftIcon={<Mail className="w-5 h-5" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          Continue
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to={`/login?role=${roleParam || 'customer'}`} className="font-medium text-primary-400 hover:text-primary-300">
          Sign in
        </Link>
      </div>
    </div>
  );
}

