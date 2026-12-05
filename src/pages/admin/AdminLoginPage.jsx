import React, { useState } from 'react';
import { Api, saveAdminSession } from '../../lib/api';

export default function AdminLoginPage({ onLoginSuccess, onBackToStorefront }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await Api.login(identifier, password);
      saveAdminSession(data.token, data.admin, rememberMe);
      onLoginSuccess(data.admin);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid admin email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-dark text-on-surface-dark flex items-center justify-center p-4 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(229,9,20,0.22) 0%, rgba(17,17,17,0.85) 45%, #080A0F 100%)'
        }}
      ></div>

      <div className="relative z-10 w-full max-w-md bg-surface-dark-container/90 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col items-center text-center mb-7">
          <img
            src="/images/snowtop-logo-white.png"
            alt="Snowtop Sports"
            className="h-14 w-auto object-contain mb-3"
          />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-athletic-red/15 border border-athletic-red/40 text-athletic-red font-mono text-[11px] uppercase tracking-widest mb-3">
            <span className="material-symbols-outlined text-xs">verified_user</span>
            <span>Admin Security Portal</span>
          </span>
          <h1 className="font-display text-headline-lg uppercase tracking-wide text-on-surface-dark">
            ADMINISTRATOR SIGN IN
          </h1>
          <p className="font-body text-body-sm text-on-surface-dark-variant mt-1">
            Manage Neon PostgreSQL categories, subcategories, products, showcase kits, orders &amp; leads.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-2xl bg-athletic-red/15 border border-athletic-red/50 text-red-200 text-xs flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-athletic-red shrink-0">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-dark-variant">
              Admin Email or Username
            </span>
            <input
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="murtza@gmail.com or murtza"
              className="rounded-xl bg-surface-dark-elevated border border-outline-dark px-4 py-3 text-body-md text-on-surface-dark placeholder:text-on-surface-dark-variant/50 focus:border-athletic-red focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-dark-variant">
              Admin Password
            </span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl bg-surface-dark-elevated border border-outline-dark pl-4 pr-11 py-3 text-body-md text-on-surface-dark placeholder:text-on-surface-dark-variant/50 focus:border-athletic-red focus:outline-none"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-dark-variant hover:text-athletic-red"
              >
                <span className="material-symbols-outlined text-lg">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between text-xs text-on-surface-dark-variant">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-outline-dark bg-surface-dark text-athletic-red focus:ring-athletic-red"
              />
              <span>Stay signed in</span>
            </label>
            <span className="inline-flex items-center gap-1 text-green-400 font-mono text-[11px]">
              <span className="material-symbols-outlined text-xs">lock</span>
              <span>PBKDF2 + HMAC</span>
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full py-3.5 rounded-full bg-primary hover:bg-dark-red disabled:opacity-60 text-on-primary font-label text-label-lg uppercase tracking-wider transition-all shadow-[0_10px_28px_rgba(229,9,20,0.4)] flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">login</span>
            <span>{loading ? 'Signing In...' : 'Sign In To Dashboard'}</span>
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-outline-dark text-center">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1.5 text-xs font-label uppercase tracking-wider text-on-surface-dark-variant hover:text-athletic-red transition-colors"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Back to Snowtop Sports Storefront</span>
          </button>
        </div>
      </div>
    </div>
  );
}
