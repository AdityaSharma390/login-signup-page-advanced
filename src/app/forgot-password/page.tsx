'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Shield, AlertTriangle, ArrowLeft, Send } from 'lucide-react';
import { forgotPasswordSchema, ForgotPasswordInput } from '@/validations/auth';
import { useToast } from '@/components/ui/ToastContext';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ThemeToggle from '@/components/ThemeToggle';

export default function ForgotPasswordPage() {
  const { success, error } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    setIsLoading(true);
    setApiError(null);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const body = await response.json();

      if (!response.ok) {
        setApiError(body.error || 'Failed to send reset link.');
        error(body.error || 'Request failed');
        return;
      }

      success('Email Sent', body.message || 'Check your inbox for a reset link.');
      setIsSent(true);
    } catch (err) {
      setApiError('An unexpected error occurred. Please verify your connection.');
      error('Connection Error', 'Failed to reach auth server.');
    } finally {
      setIsLoading(false);
    }
  };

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
            Reset Password
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider leading-relaxed">
            Recover access to your account
          </p>
        </div>

        {/* API Error Alerts */}
        {apiError && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-800 bg-rose-950/40 text-rose-300 text-xs font-semibold leading-relaxed animate-fadeIn">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        {isSent ? (
          <div className="flex flex-col items-center gap-4 text-center py-4 animate-fadeIn">
            <div className="p-3 bg-emerald-950/45 border border-emerald-800 text-emerald-400 rounded-full">
              <Send className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-md font-bold text-slate-900 dark:text-white">Check Your Inbox</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                If an account matches that email, a password reset link has been dispatched. Links are active for 1 hour.
              </p>
            </div>
            <Link
              href="/login"
              className="mt-2 text-xs font-bold text-indigo-500 hover:text-indigo-400 transition-colors uppercase tracking-wider"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
              Enter your email address. We will verify and dispatch a secure magic link to reset your account password.
            </p>
            
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              error={errors.email}
              icon={<Mail className="w-4 h-4" />}
              disabled={isLoading}
              {...register('email')}
            />

            <Button type="submit" className="mt-2" isLoading={isLoading}>
              Send Reset Link
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
