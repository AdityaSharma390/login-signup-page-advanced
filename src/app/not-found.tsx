'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Home, ArrowLeft } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative min-h-screen">
      {/* Glow backgrounds */}
      <div className="absolute top-[-10%] left-[-10%] h-[400px] w-[400px] rounded-full bg-indigo-900/10 blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[400px] w-[400px] rounded-full bg-blue-900/10 blur-[100px]" />

      <Card className="w-full max-w-md p-8 flex flex-col gap-6 text-center items-center">
        {/* Shield Icon */}
        <Link href="/" className="flex items-center gap-2 mb-2">
          <div className="p-2.5 bg-indigo-600 rounded-xl shrink-0">
            <Shield className="w-6 h-6 text-white shrink-0" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent">
            SecureAuth
          </span>
        </Link>

        {/* 404 text with scale/fade animations */}
        <div className="flex flex-col gap-1.5 mt-2">
          <motion.h1
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className="text-7xl font-black tracking-wider text-indigo-500"
          >
            404
          </motion.h1>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Page Not Found</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed max-w-xs mt-1.5">
            The page you are looking for does not exist, has been removed, or is temporarily inaccessible.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col sm:flex-row gap-3 mt-4">
          <Link href="/dashboard" className="w-full">
            <Button className="w-full" icon={<Home className="w-4 h-4 shrink-0" />}>
              Dashboard
            </Button>
          </Link>
          <button onClick={() => window.history.back()} className="w-full">
            <Button variant="secondary" className="w-full" icon={<ArrowLeft className="w-4 h-4 shrink-0" />}>
              Go Back
            </Button>
          </button>
        </div>
      </Card>
    </div>
  );
}
