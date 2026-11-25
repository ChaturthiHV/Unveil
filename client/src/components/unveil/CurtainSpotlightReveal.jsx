import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function CurtainSpotlightReveal({ onComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      onComplete?.();
      return;
    }
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1500);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion, onComplete]);

  if (prefersReducedMotion || !visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#070812]"
      >
        {/* Left & Right Stage Curtains */}
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: '-100%' }}
          transition={{ duration: 1.05, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#170b2e] via-[#241046] to-[#120924] border-r border-amber-300/20"
        />
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: '100%' }}
          transition={{ duration: 1.05, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#170b2e] via-[#241046] to-[#120924] border-l border-amber-300/20"
        />

        {/* Golden & Violet Spotlight Reveal */}
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1.05, opacity: 1 }}
          transition={{ duration: 0.75 }}
          className="relative z-10 text-center px-6"
        >
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/10 px-4 py-1 text-xs font-medium text-amber-200 shadow-[0_0_35px_rgba(251,191,36,0.35)]">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            SPOTLIGHT ON
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_0_25px_rgba(167,139,250,0.65)]">
            UNVEIL
          </h1>
          <p className="mt-2 text-sm sm:text-base text-lavender/90">
            Every Talent Has a Story. It&apos;s Time to Unveil Yours.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
