import React, { useState} from 'react';
import { loginRequest } from '../components/authApi';
import './LoginView.css';

interface LoginViewProps {
  onLoginSuccess: (token: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

      // Store profile info separately from the token so Header/other
      // components can read it without decoding the JWT
      localStorage.setItem(
        'adminUser',
        JSON.stringify({
          id: data.id,
          email: data.email,
          full_name: data.full_name,
          role: data.role,
        })
      );

      onLoginSuccess(data.access_token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-view">
      <div className="login-view__card">
        <div className="login-view__head">
          <h1 className="login-view__title">Admin Login</h1>
          <p className="text-muted text-sm">Sign in to access the dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="login-view__form">
          <div className="form-group">
            <label htmlFor="email" className="form-group__label">Email</label>
            <input
              id="email"
              type="email"
              className="form-group__input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-group__label">Password</label>
            <input
              id="password"
              type="password"
              className="form-group__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && <p className="login-view__error">{error}</p>}

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
};