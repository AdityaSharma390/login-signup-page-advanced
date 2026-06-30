'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function Background() {
  return (
    <div className="absolute inset-0 -z-50 overflow-hidden bg-slate-950 transition-colors duration-500 dark:bg-slate-950 bg-slate-50">
      {/* Light Theme Gradients */}
      <div className="absolute inset-0 block dark:hidden">
        {/* Soft floating blur circles */}
        <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-blue-200/40 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-200/40 blur-[120px]" />
        
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      {/* Dark Theme Gradients */}
      <div className="absolute inset-0 hidden dark:block">
        {/* Animated glowing plasma blobs */}
        <motion.div
          animate={{
            x: [0, 40, -20, 0],
            y: [0, -60, 40, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -top-[20%] -left-[10%] h-[600px] w-[600px] rounded-full bg-indigo-900/20 blur-[150px]"
        />
        <motion.div
          animate={{
            x: [0, -30, 40, 0],
            y: [0, 50, -40, 0],
            scale: [1, 0.95, 1.05, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -bottom-[20%] -right-[10%] h-[600px] w-[600px] rounded-full bg-blue-900/20 blur-[150px]"
        />

        {/* Technical glowing grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>
    </div>
  );
}
