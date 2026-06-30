'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Key, Lock, Users, ArrowRight, Activity } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/40">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20 shrink-0">
            <Shield className="w-5 h-5 text-white shrink-0" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent">
            SecureAuth
          </span>
        </Link>
        
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link
            href="/login"
            className="text-sm font-semibold hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="py-2.5 px-5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 transition-all active:scale-[0.98]"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <div className="flex-1 flex flex-col justify-center max-w-7xl mx-auto px-6 py-12 md:py-24 w-full">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Column: Heading */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-2 py-1.5 px-3 rounded-full bg-indigo-100 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 max-w-fit">
              <Shield className="w-4 h-4 shrink-0" />
              <span className="text-xs font-bold tracking-wide uppercase">Vercel & Production Ready</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-slate-900 dark:text-white">
              Next-Gen{' '}
              <span className="bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
                Authentication
              </span>{' '}
              Engine.
            </h1>
            
            <p className="text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed max-w-lg">
              A state-of-the-art full-stack authentication template. Secure JWT HTTP-only cookies, robust rate limiting, database sessions, and double-layered validation.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-2">
              <Link
                href="/signup"
                className="py-3.5 px-8 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 group transition-all"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 shrink-0" />
              </Link>
              <Link
                href="/login"
                className="py-3.5 px-8 rounded-xl font-bold border border-slate-300 dark:border-slate-800 bg-white/40 dark:bg-slate-900/30 hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 backdrop-blur-sm flex items-center justify-center transition-all"
              >
                Sign In
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Interactive Grid Features */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid sm:grid-cols-2 gap-6"
          >
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="p-6 rounded-2xl bg-white/40 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/80 backdrop-blur-sm shadow-sm flex flex-col gap-4 group hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all duration-300"
              >
                <div className="p-3 bg-slate-100 dark:bg-slate-850 rounded-xl text-slate-700 dark:text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-colors max-w-fit shadow-inner shrink-0">
                  {feature.icon}
                </div>
                <h3 className="text-md font-bold text-slate-950 dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full py-8 text-center text-xs text-slate-500 border-t border-slate-200/40 dark:border-slate-800/40">
        <p>© {new Date().getFullYear()} SecureAuth. Built with Next.js, Prisma, Tailwind, and Framer Motion.</p>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: <Lock className="w-5 h-5 shrink-0" />,
    title: 'HTTP-Only JWT Cookie',
    description: 'Stateless session validation with custom expiration, sameSite, and HTTP-only configurations protecting against XSS attacks.',
  },
  {
    icon: <Key className="w-5 h-5 shrink-0" />,
    title: 'Dual-Layer Validation',
    description: 'Form elements validated with client-side React Hook Form + Zod, backed by identical schemas verifying incoming REST endpoints.',
  },
  {
    icon: <Activity className="w-5 h-5 shrink-0" />,
    title: 'Brute-Force Protection',
    description: 'Failed login tracking direct to database with automatic 15-minute account lockouts and IP-level in-memory API limiters.',
  },
  {
    icon: <Users className="w-5 h-5 shrink-0" />,
    title: 'Google & GitHub OAuth',
    description: 'Preconfigured custom OAuth route handlers with automatic configuration discovery and fallback simulation mechanisms.',
  },
];
