import React, { useState } from 'react';
import {
  BadgeCheck,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import type { UserRole } from '../types';

export function LoginScreen() {
  const { signIn, signInWithGoogleAccount, isGoogleSigningIn } = useSchool();
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  const handleQuickDemo = (role: UserRole) => {
    setSelectedRole(role);
    setInlineNotice(null);
    signIn(role);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signIn(selectedRole, username);
  };

  const handleForgotPassword = () => {
    const label =
      selectedRole === 'admin'
        ? 'Admin / Principal'
        : selectedRole === 'clerk'
        ? 'Reception / Clerk'
        : 'Teacher';
    setInlineNotice(
      `Password reset instructions for ${label} are managed by the school IT office.`
    );
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-page-margin bg-background text-on-background">
      {/* Centered Soft-Elevated Login Card (20px radius) */}
      <article className="w-full max-w-[940px] rounded-card bg-surface text-on-surface shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/70 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left / Top Deep Royal Blue Academic Branding Header */}
        <section className="md:col-span-5 bg-deep-royal-blue text-on-primary p-gutter-xl flex flex-col justify-between gap-gutter-xl">
          <div className="flex flex-col gap-gutter-lg">
            {/* School Logo */}
            <div
              className="w-14 h-14 rounded-lg bg-surface/15 border border-on-primary/25 flex items-center justify-center"
              aria-label="School logo"
            >
              <GraduationCap className="w-7 h-7 text-on-primary" aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-on-primary text-balance">
                School Management System
              </h1>
              <p className="font-body text-body-md text-on-primary/85 text-pretty">
                Unified academic administration for student records, attendance, and front-office operations.
              </p>
            </div>
          </div>

          <div className="pt-gutter-md border-t border-on-primary/20 flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-primary/80">School Management System</span>
            <span className="font-mono text-mono-sm text-on-primary/90 tabular-nums">2026–2027</span>
          </div>
        </section>

        {/* Right Login Form Area */}
        <section className="md:col-span-7 p-gutter-xl flex flex-col justify-center gap-gutter-lg bg-surface">
          <header className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Sign in to your account</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Use a quick demo button below or enter your institutional credentials.
            </p>
          </header>

          {/* 3 Quick Demo Buttons */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Quick Demo Access</span>
            <div role="group" aria-label="Quick demo login buttons" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full font-label text-label-md border bg-primary text-on-primary border-primary shadow-sm hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Admin</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('clerk')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full font-label text-label-md border bg-surface-container text-on-surface border-outline-variant hover:border-primary hover:bg-primary-tint hover:text-primary transition-colors duration-state-change ease-state-change"
              >
                <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Reception</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('teacher')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full font-label text-label-md border bg-surface-container text-on-surface border-outline-variant hover:border-primary hover:bg-primary-tint hover:text-primary transition-colors duration-state-change ease-state-change"
              >
                <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Teacher</span>
              </button>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            {/* Email / Username Input */}
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-md text-on-surface">Email or Username</span>
              <div className="relative flex items-center">
                <User
                  aria-hidden="true"
                  className="w-5 h-5 text-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    selectedRole === 'admin'
                      ? 'principal@school.edu'
                      : selectedRole === 'clerk'
                      ? 'clerk@school.edu'
                      : 'teacher@school.edu'
                  }
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                />
              </div>
            </label>

            {/* Password Input */}
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-md text-on-surface">Password</span>
              <div className="relative flex items-center">
                <Lock
                  aria-hidden="true"
                  className="w-5 h-5 text-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change absolute right-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            {/* Remember Me & Forgot Password Row */}
            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-outline text-primary accent-primary focus:ring-2 focus:ring-primary-container"
                />
                <span className="font-body text-body-md text-on-surface-variant">Remember Me</span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="font-label text-label-md text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:underline transition-colors duration-state-change ease-state-change"
              >
                Forgot password?
              </button>
            </div>

            {/* Inline Status Feedback */}
            {inlineNotice && (
              <div
                role="status"
                className="px-3.5 py-2.5 rounded-md bg-primary-tint text-on-primary-container border border-primary-container flex items-center gap-gutter-sm"
              >
                <ShieldCheck className="w-[18px] h-[18px] text-primary shrink-0" aria-hidden="true" />
                <span className="font-body text-body-sm text-on-primary-container">{inlineNotice}</span>
              </div>
            )}

            {/* Sign In & Google Sync Buttons */}
            <div className="flex flex-col gap-gutter-sm mt-gutter-xs">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-state-change ease-state-change"
              >
                <span>Sign In</span>
              </button>

              <button
                type="button"
                disabled={isGoogleSigningIn}
                onClick={() => void signInWithGoogleAccount()}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60 transition-colors duration-state-change ease-state-change"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.29a12 12 0 0 0 0 10.8l4.01-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.6l4.01 3.1C6.24 6.86 8.88 4.75 12 4.75z"
                  />
                </svg>
                <span>{isGoogleSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          </form>
        </section>
      </article>
    </main>
  );
}
