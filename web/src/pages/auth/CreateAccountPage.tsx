import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { User, Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/useToast';
import { RoleBusinessOwner, RoleCustomer } from '@/lib/constants';

const createAccountSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type CreateAccountForm = z.infer<typeof createAccountSchema>;

export function CreateAccountPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const otp = searchParams.get('otp') || '';
  const roleParam = searchParams.get('role');
  const role = roleParam === 'partner' ? RoleBusinessOwner : RoleCustomer;
  
  const navigate = useNavigate();
  const { error: toastError, success } = useToast();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateAccountForm>({
    resolver: zodResolver(createAccountSchema),
  });

  const onSubmit = async (data: CreateAccountForm) => {
    setLoading(true);
    try {
      await api.auth.createUser({
        email,
        full_name: data.fullName,
        password: data.password,
        role,
        otp,
      });
      success('Account created successfully. Please login.');
      navigate(`/login?role=${roleParam}`);
    } catch (e: any) {
      toastError(e.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Complete Profile</h1>
        <p className="text-slate-600">Set up your account details</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Full Name"
          placeholder="John Doe"
          leftIcon={<User className="w-5 h-5" />}
          error={errors.fullName?.message}
          {...register('fullName')}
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

        <Input
          type="password"
          label="Confirm Password"
          placeholder="••••••••"
          leftIcon={<Lock className="w-5 h-5" />}
          showPasswordToggle
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          Create Account
        </Button>
      </form>
    </div>
  );
}
