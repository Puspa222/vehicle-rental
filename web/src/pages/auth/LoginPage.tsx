import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';

import { useForm as useRHForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { GoogleLoginButton } from '@/components/ui/GoogleLoginButton';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { RoleBusinessOwner } from '@/lib/constants';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const roleDisplay = roleParam === 'partner' ? 'Partner' : 'Customer';
  
  const navigate = useNavigate();
  const { login } = useAuth();
  const { error: toastError, success } = useToast();
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useRHForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setLoginError(null);
    try {
      const res = await api.auth.login(data.email, data.password);
      
      // Explicit role check to match intent if possible, but let the token dictate role
      if (roleParam && roleParam.toUpperCase() !== 'PARTNER' && res.role === RoleBusinessOwner) {
         // It's ok, let them in but they might be in the wrong portal. 
         // Realistically, route based on their actual role.
      }

      await login(res, res.access_token);
      success('Logged in successfully');

      if (res.role === RoleBusinessOwner) {
        navigate('/partner');
      } else {
        navigate('/customer');
      }
    } catch (e: any) {
      const msg = e.message || 'Failed to login';
      setLoginError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h1>
        <p className="text-slate-600">Login to your {roleDisplay} account</p>
      </div>

      {/* Google OAuth */}
      <GoogleLoginButton className="mb-5" role={roleParam || 'customer'} text="Continue with Google" />

      {/* Divider */}
      <div className="relative mb-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-3 bg-white/80 text-slate-500">or continue with email</span>
        </div>
      </div>

      {loginError && (
        <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-danger rounded-xl text-sm flex items-start gap-2.5 animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 text-danger mt-0.5" />
          <span className="flex-1 font-medium">{loginError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email Address"
          placeholder="you@example.com"
          leftIcon={<Mail className="w-5 h-5" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          type="password"
          label="Password"
          placeholder="••••••••"
          leftIcon={<Lock className="w-5 h-5" />}
          showPasswordToggle
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          Sign In
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-600">
        Don't have an account?{' '}
        <Link to={`/signup?role=${roleParam || 'customer'}`} className="font-medium text-primary-400 hover:text-primary-300">
          Sign up
        </Link>
      </div>
    </div>
  );
}

