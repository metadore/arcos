"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Project } from '@/data/projects';
import GadgetManual from '@/components/ui/GadgetManual';
import { useAppStore } from '@/store/useAppStore';
import { fetchGithubRepos } from '@/lib/github';

/** Lightweight ambient firefly / stardust canvas that gently reacts to the cursor. */
function MagicalFireflies() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let rafId = 0;

    const mouse = { x: -9999, y: -9999 };
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const handleMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const colors = ['192, 132, 252', '253, 224, 71', '129, 140, 248'];
    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 97) % 100) * 0.01 * width,
      y: ((i * 53) % 100) * 0.01 * height,
      r: 1.2 + (i % 4) * 0.65,
      vy: -(0.18 + (i % 5) * 0.08),
      vx: ((i % 3) - 1) * 0.12,
      phase: i * 0.6,
      color: colors[i % colors.length],
    }));

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.001;

      for (const p of particles) {
        p.x += p.vx + Math.sin(t + p.phase) * 0.15;
        p.y += p.vy;

        // Gentle cursor attraction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 180 * 180 && distSq > 4) {
          const dist = Math.sqrt(distSq);
          p.x += (dx / dist) * 0.45;
          p.y += (dy / dist) * 0.45;
        }

        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.8 + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${p.color}, 0.8)`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handleMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 -z-10 pointer-events-none" />;
}

function ArchiveCard({
  project,
  index,
  onClick,
}: {
  project: Project;
  index: number;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setGlow({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.25), ease: 'easeOut' }}
      whileHover={{ y: -5 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setGlow((g) => ({ ...g, active: false }))}
      onClick={onClick}
      className="group relative cursor-pointer rounded-2xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300
                 bg-white/[0.01] hover:bg-white/[0.04] border border-white/15 hover:border-white/30
                 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.18)]"
    >
      {/* Liquid glass specular sheen */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.01) 40%, transparent 100%)',
        }}
      />

      {/* Interactive aurora shimmer */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${glow.x}% ${glow.y}%, rgba(192, 132, 252, 0.18), rgba(253, 224, 71, 0.06) 45%, transparent 75%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-mono text-purple-300/85 uppercase tracking-wider">
            {project.category}
          </span>

          <div className="flex items-center gap-2.5">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[11px] font-mono text-purple-300/75 hover:text-amber-200 transition-colors"
              >
                GitHub ↗
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[11px] font-mono text-purple-300/75 hover:text-amber-200 transition-colors"
              >
                Demo ↗
              </a>
            )}
          </div>
        </div>

        <h3 className="text-lg font-bold text-white group-hover:text-purple-200 transition-colors mb-1.5">
          {project.gadgetName}
        </h3>

        <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
          {project.title}
        </p>
      </div>

      {project.tags.length > 0 && (
        <div className="relative z-10 flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-white/10">
          {project.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[11px] px-2.5 py-0.5 rounded-full font-mono text-purple-100/85 bg-white/[0.02] border border-white/15 backdrop-blur-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function PastPage() {
  const { setActiveGadgetId, activeGadgetId, projects, setProjects } = useAppStore();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSynced, setIsSynced] = useState(false);

  useEffect(() => {
    async function loadRepos() {
      setIsLoading(true);
      try {
        const githubRepos = await fetchGithubRepos('metadore');
        const currentProjects = useAppStore.getState().projects;
        const existingUrls = new Set(
          currentProjects.map((p) => p.githubUrl?.toLowerCase()).filter(Boolean)
        );
        const newRepos = githubRepos.filter(
          (repo) => !existingUrls.has(repo.githubUrl?.toLowerCase())
        );

        if (newRepos.length > 0) {
          setProjects([...currentProjects, ...newRepos]);
        }
        setIsSynced(true);
      } catch (error) {
        console.error('Failed to sync archives:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadRepos();
  }, [setProjects]);

  const allPastProjects = useMemo(
    () => projects.filter((p) => p.timeline === 'PAST'),
    [projects]
  );

  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(allPastProjects.map((p) => p.category)));
    return ['All', ...cats];
  }, [allPastProjects]);

  const pastProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPastProjects.filter((p) => {
      const matchCat = activeCategory === 'All' || p.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        p.gadgetName.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, allPastProjects, searchQuery]);

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden">
      {/* Tokyo Rainy Night Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="fixed inset-0 -z-20 w-full h-full object-cover"
        style={{ opacity: 0.72, pointerEvents: 'none' }}
      >
        <source src="/videos/past/bg.mp4" type="video/mp4" />
      </video>

      {/* Subtle dark overlay */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,5,20,0.58) 0%, rgba(10,5,30,0.42) 50%, rgba(5,5,20,0.72) 100%)',
        }}
      />

      {/* Live Magical Fireflies */}
      <MagicalFireflies />

      {/* Back to Home */}
      <div className="fixed top-6 left-6 z-50">
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono font-semibold
                     border border-white/20 bg-white/[0.015] backdrop-blur-md text-purple-100
                     shadow-[0_4px_20px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.18)]
                     hover:bg-white/[0.06] hover:border-white/35 transition-all"
        >
          ← Back
        </Link>
      </div>

      {/* Compact Magical Header */}
      <div className="pt-24 pb-8 px-6 text-center max-w-3xl mx-auto relative">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.015] backdrop-blur-md border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] text-[11px] font-mono text-purple-100/90 mb-4">
          <span
            className={`w-2 h-2 rounded-full ${
              isLoading
                ? 'bg-amber-300 animate-ping'
                : isSynced
                ? 'bg-emerald-400 animate-pulse'
                : 'bg-purple-400'
            }`}
          />
          <span>
            {isLoading
              ? 'Syncing live GitHub relics...'
              : isSynced
              ? `Live Archive · ${allPastProjects.length} Relics`
              : `${allPastProjects.length} Relics`}
          </span>
        </div>

        <h1
          className="text-4xl md:text-5xl font-extrabold mb-3"
          style={{ textShadow: '0 0 36px rgba(192,132,252,0.45)' }}
        >
          <span
            style={{
              background: 'linear-gradient(90deg, #e9d5ff, #c084fc, #fde68a, #c084fc)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            The Archive
          </span>
        </h1>
        <p className="text-sm md:text-base text-purple-100/70 max-w-xl mx-auto">
          Earlier experiments and past builds preserved from the 4D Pocket.
        </p>
      </div>

      {/* Search + Category Filter */}
      <div className="flex flex-col items-center gap-4 px-6 mb-10 max-w-4xl mx-auto">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search relics or tags..."
          className="w-full max-w-xs px-4 py-2 rounded-full text-xs font-mono text-white placeholder:text-purple-200/50
                     bg-white/[0.015] border border-white/15 focus:border-white/35 focus:bg-white/[0.04] focus:outline-none
                     backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-all"
        />

        <div className="flex flex-wrap gap-2 justify-center">
          {availableCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border backdrop-blur-md cursor-pointer ${
                activeCategory === cat
                  ? 'bg-white/[0.06] border-white/35 text-white shadow-[0_0_16px_rgba(192,132,252,0.3),inset_0_1px_0_rgba(255,255,255,0.22)]'
                  : 'bg-white/[0.01] border-white/10 text-gray-300 hover:text-white hover:bg-white/[0.04] hover:border-white/25'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Clean 3-Column Project Grid */}
      <div className="max-w-6xl mx-auto px-6 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {pastProjects.map((project, idx) => (
              <ArchiveCard
                key={project.id}
                project={project}
                index={idx}
                onClick={() => setActiveGadgetId(project.id)}
              />
            ))}
          </AnimatePresence>
        </div>

        {pastProjects.length === 0 && !isLoading && (
          <div className="text-center py-20 font-mono text-purple-300/50 text-sm">
            No relics match your filter.
          </div>
        )}

        {isLoading && pastProjects.length === 0 && (
          <div className="text-center py-20 font-mono text-purple-300 text-sm flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
            <p>Loading archives...</p>
          </div>
        )}
      </div>

      {/* Gadget Manual Modal */}
      <AnimatePresence>
        {activeGadgetId && <GadgetManual />}
      </AnimatePresence>
    </div>
  );
}
