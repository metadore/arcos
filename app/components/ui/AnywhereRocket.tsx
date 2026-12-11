"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';

export default function AnywhereRocket() {
  const router = useRouter();
  const [launching, setLaunching] = useState(false);

  const handleWarp = () => {
    if (launching) return;
    setLaunching(true);

    setTimeout(() => {
      const { projects, setActiveGadgetId } = useAppStore.getState();
      const presentProjects = projects.filter((p) => p.timeline === 'PRESENT');
      const pool = presentProjects.length > 0 ? presentProjects : projects;

      if (pool.length > 0) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        setActiveGadgetId(pick.id);
      } else {
        router.push('/art');
      }
      setLaunching(false);
    }, 450);
  };

  return (
    <button
      type="button"
      onClick={handleWarp}
      disabled={launching}
      className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm
                 bg-white/5 border border-sky-400/35 text-sky-300
                 hover:bg-sky-500 hover:border-sky-400 hover:text-white
                 transition-all duration-300 shadow-[0_5px_15px_rgba(0,0,0,0.3)]
                 hover:shadow-[0_0_20px_rgba(56,189,248,0.55)] cursor-pointer disabled:opacity-70"
      title="Blast off to a random gadget!"
    >
      <motion.img
        src="/gadgets/anywhere-rocket.svg"
        alt="Anywhere Rocket"
        className="w-4 h-4 object-contain"
        animate={
          launching
            ? { y: [0, 2, -24], x: [0, -1, 1, 0], scale: [1, 1.15, 0.8], opacity: [1, 1, 0] }
            : { y: 0, opacity: 1 }
        }
        transition={{ duration: 0.42, ease: 'easeIn' }}
      />
      <span>{launching ? 'Warping...' : 'Random Warp'}</span>
    </button>
  );
}
