'use client';

import { useState } from 'react';
import { createBrowser } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { track } from '@/lib/analytics';
import { inputCls, labelCls, primaryBtn, PasswordInput, FormAlert, Spinner } from '@/components/auth/AuthUI';

export default function LoginForm({ onForgot }: { onForgot: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const supabase = createBrowser();

    // 1. Email + password
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (authError) {
      setError(
        /invalid login credentials/i.test(authError.message)
          ? 'That email and password don’t match. Check them and try again.'
          : /email not confirmed/i.test(authError.message)
          ? 'Please confirm your email first. Check your inbox (and spam) for the link we sent.'
          : authError.message
      );
      setLoading(false);
      return;
    }

    track('login', { method: 'email' });

    try {
      // 2. Accounts with an authenticator app must enter their code next.
      const { data: mfaData, error: mfaError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (mfaError) throw mfaError;

      if (mfaData && mfaData.nextLevel === 'aal2' && mfaData.currentLevel !== 'aal2') {
        toast.success('Enter the code from your authenticator app.');
        router.push('/verify-mfa');
        return;
      }

      toast.success('Welcome back!');
      router.push('/dashboard');
      router.refresh();
    } catch {
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4" noValidate={false}>
      {error && <FormAlert kind="error">{error}</FormAlert>}

      <div>
        <label htmlFor="login-email" className={labelCls}>Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className={inputCls}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="login-password" className="text-sm font-semibold text-slate-800">Password</label>
          <button
            type="button"
            onClick={onForgot}
            className="text-sm font-semibold text-[#512d7c] hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <button type="submit" disabled={loading} className={primaryBtn}>
        {loading ? <><Spinner /> Logging in…</> : 'Log in'}
      </button>
    </form>
  );
}
