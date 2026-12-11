"use client";

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

const QUOTES = [
  "Hi! I'm keeping watch over the 4D Pocket!",
  "Got any Dorayaki? Check the pocket on the right!",
  "Click 'Random Warp' to explore a surprise gadget!",
  "Everything is better with a little curiosity.",
];

export default function CornerCompanion() {
  const pathname = usePathname();
  const [speech, setSpeech] = useState<string | null>(null);
  const [isJumping, setIsJumping] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const say = (text: string, duration = 2600) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSpeech(text);
    timerRef.current = setTimeout(() => setSpeech(null), duration);
  };

  useEffect(() => {
    const handleFed = () => {
      setIsJumping(true);
      say("Yum!! Thank you for the Dorayaki! 🥞", 2400);
      setTimeout(() => setIsJumping(false), 700);
    };

    window.addEventListener('arcos-dorayaki-fed', handleFed);
    return () => {
      window.removeEventListener('arcos-dorayaki-fed', handleFed);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    setIsJumping(true);
    say(QUOTES[quoteIdx % QUOTES.length]);
    setQuoteIdx((prev) => prev + 1);
    setTimeout(() => setIsJumping(false), 650);
  };

  if (pathname === '/contact') return null;

  return (
    <div className="fixed bottom-6 left-6 z-30 hidden sm:flex flex-col items-start gap-2 select-none">
      <AnimatePresence>
        {speech && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            className="max-w-[210px] px-3 py-2 rounded-2xl rounded-bl-sm bg-black/75 backdrop-blur-md border border-sky-400/40 text-xs text-sky-100 shadow-lg"
          >
            {speech}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleClick}
        aria-label="Corner Companion"
        title="Say hi!"
        animate={
          isJumping
            ? { y: [0, -18, 0, -8, 0], rotate: [0, -8, 8, -4, 0] }
            : { y: [0, -4, 0] }
        }
        transition={
          isJumping
            ? { duration: 0.6, ease: 'easeOut' }
            : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
        }
        whileHover={{ scale: 1.1, rotate: 6 }}
        whileTap={{ scale: 0.92 }}
        className="w-14 h-14 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 backdrop-blur-md flex items-center justify-center shadow-[0_6px_20px_rgba(0,150,214,0.28)] cursor-pointer"
      >
        <img
          src="/gadgets/doraemon.svg"
          alt="Doraemon Companion"
          className="w-10 h-10 object-contain pointer-events-none"
        />
      </motion.button>
    </div>
  );
}
