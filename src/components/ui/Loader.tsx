'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function Loader() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-10%] h-[400px] w-[400px] rounded-full bg-indigo-900/10 blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[400px] w-[400px] rounded-full bg-blue-900/10 blur-[100px]" />

      <div className="relative flex flex-col items-center gap-4">
        {/* Pulsing glow particles */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute h-20 w-20 rounded-full bg-indigo-500/20 blur-md"
        />
        
        {/* Inner spinner */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="h-10 w-10 rounded-full border-t-2 border-r-2 border-indigo-500 border-b-2 border-l-2 border-l-transparent border-b-transparent shrink-0"
        />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-xs font-semibold uppercase tracking-widest text-slate-400"
        >
          Loading System
        </motion.p>
      </div>
    </div>
  );
}
