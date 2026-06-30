'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, Shield, User, AlertTriangle, ArrowLeft, Check, X } from 'lucide-react';
import { signupSchema, SignupInput } from '@/validations/auth';
import { useToast } from '@/components/ui/ToastContext';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import OAuthButtons from '@/components/OAuthButtons';
import ThemeToggle from '@/components/ThemeToggle';

export default function SignupPage() {
  const router = useRouter();
  const { success, error } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [passwordValue, setPasswordValue] = useState('');

  // Hook form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: SignupInput) => {
    setIsLoading(true);
    setApiError(null);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const body = await response.json();

      if (!response.ok) {
        setApiError(body.error || 'Registration failed. Please check your details.');
        error(body.error || 'Sign up failed');
        return;
      }

      success('Account Created!', body.message || 'Please check your email to verify.');
      router.push('/login?signup=success');
    } catch (err) {
      setApiError('An unexpected error occurred. Please verify your connection.');
      error('Connection Error', 'Failed to reach auth server.');
    } finally {
      setIsLoading(false);
    }
  };

  // Password strength check criteria
  const passwordCriteria = [
    { label: 'At least 8 characters', check: (val: string) => val.length >= 8 },
    { label: 'One uppercase letter (A-Z)', check: (val: string) => /[A-Z]/.test(val) },
    { label: 'One lowercase letter (a-z)', check: (val: string) => /[a-z]/.test(val) },
    { label: 'One number (0-9)', check: (val: string) => /\d/.test(val) },
    { label: 'One special character (@$!%*?&)', check: (val: string) => /[@$!%*?&]/.test(val) },
  ];

  const score = passwordCriteria.filter((c) => c.check(passwordValue)).length;
  
  const getStrengthColor = () => {
    if (passwordValue.length === 0) return 'bg-slate-350 dark:bg-slate-800';
    if (score <= 2) return 'bg-rose-500';
    if (score <= 4) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getStrengthLabel = () => {
    if (passwordValue.length === 0) return 'Not entered';
    if (score <= 2) return 'Weak';
    if (score <= 4) return 'Medium';
    return 'Strong';
  };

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
            Create Account
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Register your secure profile
          </p>
        </div>

        {/* API Alerts */}
        {apiError && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-800 bg-rose-950/40 text-rose-300 text-xs font-semibold leading-relaxed animate-fadeIn">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            error={errors.fullName}
            icon={<User className="w-4 h-4" />}
            disabled={isLoading}
            {...register('fullName')}
          />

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
              {...register('password', {
                onChange: (e) => setPasswordValue(e.target.value),
              })}
            />

            {/* Password Strength Indicator */}
            {passwordValue.length > 0 && (
              <div className="mt-2.5 p-3 rounded-xl bg-slate-100/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800/80 animate-fadeIn">
                <div className="flex justify-between items-center mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Strength: {getStrengthLabel()}</span>
                  <span>{score}/5 passed</span>
                </div>
                {/* Visual Progress Bar */}
                <div className="h-1.5 w-full bg-slate-250 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full transition-all duration-500 ${getStrengthColor()}`}
                    style={{ width: `${(score / 5) * 100}%` }}
                  />
                </div>
                {/* Individual Checklist */}
                <ul className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {passwordCriteria.map((c, i) => {
                    const passed = c.check(passwordValue);
                    return (
                      <li key={i} className="flex items-center gap-1.5">
                        {passed ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <X className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" />
                        )}
                        <span className={passed ? 'text-slate-900 dark:text-slate-200 font-bold' : ''}>
                          {c.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            error={errors.confirmPassword}
            icon={<Lock className="w-4 h-4" />}
            disabled={isLoading}
            {...register('confirmPassword')}
          />

          <Button type="submit" className="mt-2" isLoading={isLoading}>
            Sign Up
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
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-bold text-indigo-500 hover:text-indigo-400 transition-colors"
          >
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
