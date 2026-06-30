'use client';

import React, { forwardRef } from 'react';
import { FieldError } from 'react-hook-form';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: FieldError | string;
  icon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = '', ...props }, ref) => {
    const errorText = typeof error === 'string' ? error : error?.message;

    return (
      <div className="w-full flex flex-col gap-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </label>
        <div className="relative">
          {icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full py-3 px-4 rounded-xl text-sm font-medium
              bg-slate-100/50 dark:bg-slate-950/40
              border ${errorText ? 'border-rose-500 dark:border-rose-500/50' : 'border-slate-200 dark:border-slate-800/80'}
              text-slate-900 dark:text-slate-100
              placeholder:text-slate-400 dark:placeholder:text-slate-600
              outline-none transition-all duration-300
              focus:ring-2 ${errorText ? 'focus:ring-rose-500/20' : 'focus:ring-indigo-500/20 dark:focus:ring-indigo-500/30'}
              focus:border-indigo-500 dark:focus:border-indigo-500
              ${icon ? 'pl-11' : ''}
              ${className}
            `}
            {...props}
          />
        </div>
        {errorText && (
          <p className="text-xs text-rose-500 font-semibold tracking-wide mt-0.5 animate-fadeIn">
            {errorText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
