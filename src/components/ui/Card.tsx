'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
}

export default function Card({ children, className = '', animate = true }: CardProps) {
  const CardContainer = animate ? motion.div : 'div';
  
  const animationProps = animate
    ? {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: 'easeOut' },
      }
    : {};

  return (
    // @ts-ignore
    <CardContainer
      {...animationProps}
      className={`
        relative overflow-hidden
        bg-white/80 dark:bg-slate-900/50 
        backdrop-blur-xl 
        border border-slate-200 dark:border-slate-800/80 
        shadow-[0_8px_32px_0_rgba(15,23,42,0.06)] dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]
        rounded-2xl
        transition-all duration-300
        ${className}
      `}
    >
      {children}
    </CardContainer>
  );
}
