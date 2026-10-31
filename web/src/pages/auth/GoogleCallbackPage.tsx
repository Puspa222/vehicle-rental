import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { Spinner } from '@/components/ui/Spinner';
import { AlertCircle, CheckCircle } from 'lucide-react';
import type { User, Role } from '@/lib/types';
import { RoleCustomer, RoleBusinessOwner } from '@/lib/constants';

export function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, updateUser } = useAuth();
  const { error: toastError, success: toastSuccess } = useToast();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Prevent double-execution in React StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    // Helper to extract param from query or hash fragment
    const getParam = (key: string): string | null => {
      const qVal = searchParams.get(key);
      if (qVal) return qVal;
      const hash = window.location.hash.startsWith('#')
        ? window.location.hash.substring(1)
        : window.location.hash;
      const hashParams = new URLSearchParams(hash);
      return hashParams.get(key);
    };

    const error = getParam('error');
    const errorDescription = getParam('error_description');
    const code = getParam('code');
    const state = getParam('state');
    const directAccessToken = getParam('access_token');

    // 1. Check for error from Google OAuth consent screen
    if (error) {
      const msg = errorDescription || (error === 'access_denied'
        ? 'Google sign-in was cancelled or access was denied.'
        : `Google sign-in failed: ${error}`);
      setStatus('error');
      setErrorMessage(msg);
      toastError(msg);
      return;
    }

    // 2. Direct token fallback (if backend redirected with token params directly)
    if (directAccessToken) {
      const id = getParam('id') || '';
      const email = getParam('email') || '';
      const fullName = getParam('full_name') || 'Google User';
      const role = (getParam('role') || RoleCustomer) as Role;
      const isVerified = getParam('is_verified') === 'true';

      const user: User = {
        id,
        email,
        full_name: fullName,
        role,
        is_verified: isVerified,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      login(user, directAccessToken);
      setStatus('success');
      toastSuccess('Signed in with Google successfully!');

      // Remove sensitive query params from browser address bar
      window.history.replaceState({}, document.title, window.location.pathname);

      if (role === RoleBusinessOwner) {
        navigate('/partner', { replace: true });
      } else {
        navigate('/customer', { replace: true });
      }
      return;
    }

    // 3. Authorization code exchange flow (recommended & standard)
    if (!code) {
      const msg = 'No authorization code was received from Google.';
      setStatus('error');
      setErrorMessage(msg);
      toastError(msg);
      return;
    }

    // Exchange auth code with backend
    api.auth
      .googleCallback(code, state || undefined)
      .then(async (data) => {
        const user: User = {
          id: data.id,
          email: data.email,
          full_name: data.full_name,
          role: data.role as Role,
          is_verified: data.is_verified,
          created_at: data.created_at || new Date().toISOString(),
          updated_at: data.updated_at || new Date().toISOString(),
        };

        login(user, data.access_token);
        setStatus('success');
        toastSuccess('Signed in with Google successfully!');

        // Background fetch full profile to ensure all details are up-to-date
        api.whoAmI
          .getMe()
          .then((me) => {
            updateUser({
              id: me.id,
              email: me.email,
              full_name: me.full_name,
              role: me.role as Role,
              is_verified: me.is_verified,
              created_at: me.created_at,
              updated_at: me.updated_at,
            });
          })
          .catch(() => {
            // Non-critical, user already authenticated
          });

        // Clean query params from URL
        window.history.replaceState({}, document.title, window.location.pathname);

        // Redirect based on user role
        if (data.role === RoleBusinessOwner) {
          navigate('/partner', { replace: true });
        } else {
          navigate('/customer', { replace: true });
        }
      })
      .catch((err: any) => {
        setStatus('error');
        const msg = err?.message || 'Failed to complete Google authentication.';
        setErrorMessage(msg);
        toastError(msg);
      });
  }, [searchParams, navigate, login, updateUser, toastError, toastSuccess]);

  if (status === 'error') {
    return (
      <div className="animate-fade-in text-center py-4">
        <div className="w-16 h-16 mx-auto mb-4 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">Sign-in Failed</h1>
        <p className="text-slate-600 text-sm mb-6 max-w-sm mx-auto">{errorMessage}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium transition-colors"
          >
            Back to Login
          </button>
          <button
            type="button"
            onClick={() => navigate('/welcome', { replace: true })}
            className="px-6 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium transition-colors"
          >
            Home
          </button>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="animate-fade-in text-center py-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center">
          <CheckCircle className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">Authenticated!</h1>
        <p className="text-slate-600 text-sm">Redirecting to your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in text-center py-6">
      <Spinner size="lg" className="mx-auto mb-4" />
      <h1 className="text-xl font-bold text-slate-900 mb-2">Signing you in with Google...</h1>
      <p className="text-slate-600 text-sm">Please wait while we verify your account credentials.</p>
    </div>
  );
}
