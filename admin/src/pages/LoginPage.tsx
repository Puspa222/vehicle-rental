import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginRequest } from '../features/auth/components/authApi';
import { useAuthStore } from '../stores/authStore';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const data = await loginRequest({ email, password });

      if (data.role !== 'ADMIN') {
        setError('This account does not have admin access');
        return;
      }

      login(
        { id: data.id, email: data.email, full_name: data.full_name, role: data.role },
        data.access_token
      );
      
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-bg p-4">
      <div className="w-full max-w-[380px] p-8 rounded-[12px] bg-surface-card shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
        <div className="mb-6">
          <h1 className="m-0 mb-1 text-[22px] font-semibold">Admin Login</h1>
          <p className="text-txt-muted text-sm m-0">Sign in to access the dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-[13px] font-medium text-txt-muted">Email</label>
            <input
              id="email"
              type="email"
              className="px-3 py-2.5 border border-[#ddd] rounded-lg text-sm focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(38,97,231,0.12)]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-[13px] font-medium text-txt-muted">Password</label>
            <input
              id="password"
              type="password"
              className="px-3 py-2.5 border border-[#ddd] rounded-lg text-sm focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(38,97,231,0.12)]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && <p className="m-0 py-2 px-3 rounded-md bg-danger-light text-danger text-[13px]">{error}</p>}

          <button
            type="submit"
            className="w-full mt-2 bg-primary text-white py-2.5 rounded-btn text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
};