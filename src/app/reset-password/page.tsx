'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Shield, AlertTriangle, ArrowLeft } from 'lucide-react';
import { resetPasswordSchema, ResetPasswordInput } from '@/validations/auth';
import { useToast } from '@/components/ui/ToastContext';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ThemeToggle from '@/components/ThemeToggle';

function ResetPasswordFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success, error } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const token = searchParams.get('token');

  // Verify token is present in URL
  useEffect(() => {
    if (!token) {
      setApiError('Password reset token is missing. Please check your link or request a new one.');
    }
  }, [token]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ResetPasswordInput) => {
    if (!token) {
      setApiError('Cannot reset password without token.');
      return;
    }

    setIsLoading(true);
    setApiError(null);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          password: data.password,
          confirmPassword: data.confirmPassword,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        setApiError(body.error || 'Failed to reset password.');
        error(body.error || 'Reset failed');
        return;
      }

      success('Success!', 'Your password has been successfully reset. You can now log in.');
      router.push('/login?reset=true');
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
          Create New Password
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
          Update account credentials
        </p>
      </div>

      {/* API Errors */}
      {apiError && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-800 bg-rose-950/40 text-rose-300 text-xs font-semibold leading-relaxed animate-fadeIn">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      {!token ? (
        <div className="flex flex-col gap-4 text-center mt-2">
          <Link href="/forgot-password">
            <Button variant="secondary">Request new reset link</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="New Password"
            type="password"
            placeholder="••••••••"
            error={errors.password}
            icon={<Lock className="w-4 h-4" />}
            disabled={isLoading}
            {...register('password')}
          />

          <Input
            label="Confirm New Password"
            type="password"
            placeholder="••••••••"
            error={errors.confirmPassword}
            icon={<Lock className="w-4 h-4" />}
            disabled={isLoading}
            {...register('confirmPassword')}
          />

          <Button type="submit" className="mt-2" isLoading={isLoading}>
            Update Password
          </Button>
        </form>
      )}
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative min-h-screen">
      {/* Top Controls */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <Link
          href="/login"
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Login</span>
        </Link>
        <ThemeToggle />
      </div>

      <Suspense fallback={
        <div className="w-full max-w-md h-96 flex items-center justify-center bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest animate-pulse">Loading reset page...</p>
        </div>
      }>
        <ResetPasswordFormContent />
      </Suspense>
    </div>
  );
}
