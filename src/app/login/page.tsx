'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, Shield, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { loginSchema, LoginInput } from '@/validations/auth';
import { useToast } from '@/components/ui/ToastContext';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import OAuthButtons from '@/components/OAuthButtons';
import ThemeToggle from '@/components/ThemeToggle';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success, error } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Hook form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  // Watch URL parameters for verification or reset statuses
  useEffect(() => {
    const verified = searchParams.get('verified');
    const paramError = searchParams.get('error');
    const resetSuccess = searchParams.get('reset');

    if (verified === 'true') {
      success('Email Verified!', 'Your account has been successfully verified. You can now log in.');
    }
    
    if (resetSuccess === 'true') {
      success('Password Reset Successful', 'Your password has been changed. Use your new password to log in.');
    }

    if (paramError) {
      if (paramError === 'token_expired') {
        setApiError('Your email verification link has expired. Please sign up again.');
      } else if (paramError === 'invalid_token' || paramError === 'token_not_found') {
        setApiError('The verification link is invalid or has already been used.');
      } else if (paramError === 'oauth_configuration_error') {
        setApiError('OAuth provider credentials are not configured in environment variables.');
      } else if (paramError === 'oauth_failed') {
        setApiError('Authentication with OAuth provider failed.');
      } else {
        setApiError('An error occurred during verification.');
      }
    }
  }, [searchParams, success]);

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setApiError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const body = await response.json();

      if (!response.ok) {
        setApiError(body.error || 'Invalid credentials. Please try again.');
        error(body.error || 'Login failed');
        return;
      }

      success('Logged In', 'Welcome back to SecureAuth!');
      
      // Check for redirect URL
      const redirectTo = searchParams.get('redirectTo') || '/dashboard';
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setApiError('An unexpected error occurred. Please verify your connection.');
      error('Connection Error', 'Failed to reach auth server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-2 text-center">
        <Link href="/" className="flex items-center justify-center gap-2 mb-2 self-center">
          <div className="p-2 bg-indigo-600 rounded-xl shrink-0">
            <Shield className="w-5 h-5 text-white shrink-0" />
          </div>
          <span className="text-md font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent">
            SecureAuth
          </span>
        </Link>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Welcome Back
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
          Secure sign-in to your account
        </p>
      </div>

      {/* Query/API Alerts */}
      {apiError && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-800 bg-rose-950/40 text-rose-300 text-xs font-semibold leading-relaxed animate-fadeIn">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      {searchParams.get('verified') === 'true' && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-emerald-800 bg-emerald-950/40 text-emerald-300 text-xs font-semibold leading-relaxed animate-fadeIn">
          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Email verified successfully! You can now log in below.</span>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          error={errors.email}
          icon={<Mail className="w-4 h-4" />}
          disabled={isLoading}
          {...register('email')}
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password}
            icon={<Lock className="w-4 h-4" />}
            disabled={isLoading}
            {...register('password')}
          />
          <div className="flex items-center justify-between mt-1 text-xs">
            <label className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                className="w-4 h-4 accent-indigo-600 rounded border-slate-350 dark:border-slate-800 shrink-0"
                disabled={isLoading}
                {...register('rememberMe')}
              />
              <span>Remember me</span>
            </label>
            <Link
              href="/forgot-password"
              className="font-bold text-indigo-500 hover:text-indigo-400 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" className="mt-2" isLoading={isLoading}>
          Sign In
        </Button>
      </form>

      {/* Divider */}
      <div className="relative flex items-center justify-center w-full my-1">
        <div className="absolute inset-x-0 h-px bg-slate-200 dark:bg-slate-800" />
        <span className="relative px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900/60 rounded-full border border-slate-200 dark:border-slate-800/80 backdrop-blur-sm">
          Or continue with
        </span>
      </div>

      {/* OAuth Buttons */}
      <OAuthButtons />

      {/* Footer Links */}
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Don&apos;t have an account?{' '}
        <Link
          href="/signup"
          className="font-bold text-indigo-500 hover:text-indigo-400 transition-colors"
        >
          Sign up
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative min-h-screen">
      {/* Top Controls */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Home</span>
        </Link>
        <ThemeToggle />
      </div>

      {/* Suspense wrap to enable static HTML export and App Router safety */}
      <Suspense fallback={
        <div className="w-full max-w-md h-96 flex items-center justify-center bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest animate-pulse">Loading login...</p>
        </div>
      }>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
