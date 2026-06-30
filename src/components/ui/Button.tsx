'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends HTMLMotionProps<'button'> {
  isLoading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export default function Button({
  isLoading = false,
  variant = 'primary',
  children,
  icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const isButtonDisabled = disabled || isLoading;

  const baseStyles = 'w-full py-3 px-6 rounded-xl text-sm font-semibold tracking-wide flex items-center justify-center gap-2.5 transition-colors cursor-pointer select-none';
  
  const variantStyles = {
    primary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 border border-indigo-500/20 active:bg-indigo-700',
    secondary: 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300/30',
    danger: 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/10 hover:shadow-rose-500/20 border border-rose-500/20 active:bg-rose-700',
  };

  return (
    <motion.button
      whileTap={isButtonDisabled ? {} : { scale: 0.98 }}
      className={`
        ${baseStyles} 
        ${variantStyles[variant]} 
        ${isButtonDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''} 
        ${className}
      `}
      disabled={isButtonDisabled}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin -ml-1 mr-3 h-5 w-5 text-current shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      
      <span>{isLoading ? 'Processing...' : children}</span>
    </motion.button>
  );
}
