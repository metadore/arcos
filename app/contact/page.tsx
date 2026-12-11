"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  Globe,
  Hammer,
  Heart,
  Mail,
  MapPin,
  Moon,
  Phone,
  RotateCcw,
  Send,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import MinecraftVoxelWorld from './MinecraftVoxelWorld';
import {
  BUILD_BLOCK_PALETTE,
  CONTACT_CHANNELS,
  ContactChannel,
  PROFILE_FROM_PDF,
  VoxelBlockPaletteItem,
} from './contactData';

/**
 * Drop your live Minecraft wallpaper video at:
 *   public/videos/contact/minecraft-wallpaper.mp4
 * and flip ENABLE_DEFAULT_LIVE_WALLPAPER to true.
 */
const DEFAULT_LIVE_WALLPAPER_PATH = '/videos/contact/minecraft-wallpaper.mp4';
const ENABLE_DEFAULT_LIVE_WALLPAPER = false;

function playMinecraftSfx(type: 'click' | 'xp' | 'place' | 'break' | 'levelup') {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(680, now + 0.04);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'xp') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.23);
    } else if (type === 'place') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.07);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'break') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.09);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      osc.frequency.setValueAtTime(1046.5, now + 0.24);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.start(now);
      osc.stop(now + 0.44);
    }
  } catch {
    // Ignore WebAudio autoplay restrictions
  }
}

function GithubSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedinSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function getChannelIcon(id: ContactChannel['id'], className = 'w-4 h-4') {
  switch (id) {
    case 'email':
      return <Mail className={className} />;
    case 'phone':
      return <Phone className={className} />;
    case 'website':
      return <Globe className={className} />;
    case 'github':
      return <GithubSvg className={className} />;
    case 'linkedin':
      return <LinkedinSvg className={className} />;
    case 'location':
      return <MapPin className={className} />;
  }
}

export default function ContactPage() {
  const [selectedId, setSelectedId] = useState<ContactChannel['id']>('email');
  const [activeTab, setActiveTab] = useState<'contact' | 'profile'>('contact');
  const [panelOpen, setPanelOpen] = useState(true);
  const [isNight, setIsNight] = useState(false);
  const [buildMode, setBuildMode] = useState(false);
  const [activeBlockId, setActiveBlockId] = useState<VoxelBlockPaletteItem['id']>('diamond');
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);

  // XP & Toast state (starts at Level 2 like PDF Page 10!)
  const [xpPoints, setXpPoints] = useState(25);
  const [placedCount, setPlacedCount] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Camera & Clear triggers
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);
  const [clearVoxelsTrigger, setClearVoxelsTrigger] = useState(0);

  // Book & Quill ("1 PLAY = 1 HELLO") Modal
  const [helloModalOpen, setHelloModalOpen] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [questTopic, setQuestTopic] = useState('Research / AI-ML Collab');
  const [messageBody, setMessageBody] = useState('');

  const selectedChannel = useMemo(
    () => CONTACT_CHANNELS.find((c) => c.id === selectedId) ?? CONTACT_CHANNELS[0],
    [selectedId]
  );

  // Level 2 baseline + 1 level every 100 XP
  const level = 2 + Math.floor(xpPoints / 100);
  const xpProgress = xpPoints % 100;
  const totalSegments = 18;
  const filledSegments = Math.round((xpProgress / 100) * totalSegments);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const awardXp = useCallback(
    (amount: number, reason?: string) => {
      setXpPoints((prev) => {
        const prevLvl = 2 + Math.floor(prev / 100);
        const next = prev + amount;
        const nextLvl = 2 + Math.floor(next / 100);
        if (nextLvl > prevLvl) {
          if (sfxEnabled) playMinecraftSfx('levelup');
          showToast(`LEVEL UP! Reached LVL ${nextLvl}!`);
        } else if (reason) {
          showToast(`${reason} (+${amount} XP)`);
        }
        return next;
      });
    },
    [sfxEnabled, showToast]
  );

  const handleSelectChannel = useCallback(
    (id: ContactChannel['id']) => {
      setSelectedId(id);
      setActiveTab('contact');
      setPanelOpen(true);
      if (sfxEnabled) playMinecraftSfx('click');
    },
    [sfxEnabled]
  );

  const handleCopy = useCallback(
    async (id: string, text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
        if (sfxEnabled) playMinecraftSfx('xp');
        awardXp(15, `Copied ${label}`);
      } catch {
        showToast('Clipboard blocked — select and copy manually');
      }
    },
    [awardXp, sfxEnabled, showToast]
  );

  const handleVoxelAction = useCallback(
    (action: 'place' | 'break') => {
      if (action === 'place') {
        setPlacedCount((c) => c + 1);
        if (sfxEnabled) playMinecraftSfx('place');
        awardXp(5);
      } else {
        setPlacedCount((c) => Math.max(0, c - 1));
        if (sfxEnabled) playMinecraftSfx('break');
      }
    },
    [awardXp, sfxEnabled]
  );

  // Keyboard shortcuts: 1-6 select contact beacons, B toggles build mode, H opens Book & Quill
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const num = Number(e.key);
      if (num >= 1 && num <= 6) {
        const channel = CONTACT_CHANNELS[num - 1];
        if (channel) handleSelectChannel(channel.id);
      } else if (e.key.toLowerCase() === 'b') {
        setBuildMode((prev) => {
          const next = !prev;
          showToast(
            next
              ? 'Build Mode ON: Click to place block · Shift+Click to break'
              : 'Explore Mode ON: Click beacons to inspect contacts'
          );
          return next;
        });
      } else if (e.key.toLowerCase() === 'h') {
        setHelloModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectChannel, showToast]);

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `[1 PLAY = 1 HELLO] ${questTopic}${senderName ? ` — from ${senderName}` : ''}`
    );
    const body = encodeURIComponent(
      `${messageBody || 'Hey Pratha! Saw your portfolio and wanted to connect.'}\n\n— ${
        senderName || 'A curious visitor'
      }`
    );
    return `mailto:prathasinghkharsan@gmail.com?subject=${subject}&body=${body}`;
  }, [messageBody, questTopic, senderName]);

  return (
    <div className="relative w-full h-screen overflow-hidden select-none font-mono text-white">
      {/* ── Live Minecraft Wallpaper Slot (behind transparent 3D WebGL canvas) ── */}
      {ENABLE_DEFAULT_LIVE_WALLPAPER && (
        <>
          <video
            autoPlay
            loop
            muted
            playsInline
            className="fixed inset-0 -z-20 w-full h-full object-cover"
          >
            <source src={DEFAULT_LIVE_WALLPAPER_PATH} type="video/mp4" />
          </video>
          <div className="fixed inset-0 -z-10 bg-black/20 pointer-events-none" />
        </>
      )}

      {/* ── Full-Viewport 3D Voxel Minecraft World (Three.js) ── */}
      <MinecraftVoxelWorld
        selectedId={selectedId}
        onSelectChannel={handleSelectChannel}
        onOpenHelloModal={() => {
          if (sfxEnabled) playMinecraftSfx('click');
          setHelloModalOpen(true);
        }}
        onHoverLabel={setHoverLabel}
        onVoxelAction={handleVoxelAction}
        buildMode={buildMode}
        activeBlockId={activeBlockId}
        isNight={isNight}
        wallpaperActive={ENABLE_DEFAULT_LIVE_WALLPAPER}
        resetCameraTrigger={resetCameraTrigger}
        clearVoxelsTrigger={clearVoxelsTrigger}
      />

      {/* ── Center Minecraft Crosshair (in Build Mode) ── */}
      {buildMode && (
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-10">
          <div className="relative w-5 h-5 opacity-75">
            <span className="absolute left-1/2 top-0 -translate-x-1/2 w-[2px] h-5 bg-white mix-blend-difference" />
            <span className="absolute top-1/2 left-0 -translate-y-1/2 h-[2px] w-5 bg-white mix-blend-difference" />
          </div>
        </div>
      )}

      {/* ── Top Minecraft HUD Bar ── */}
      <header className="fixed top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: Exit Portal + Player Identity Crest */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 bg-[#1e1e24]/90 hover:bg-[#2c2c36] border-2 border-[#555566] shadow-[3px_3px_0px_#000] text-xs font-bold text-cyan-300 transition-transform active:translate-y-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>EXIT WORLD</span>
          </Link>

          <div className="hidden md:flex items-center gap-3 px-3.5 py-1.5 bg-[#1a1c26]/90 border-2 border-[#4b5563] shadow-[3px_3px_0px_#000]">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-wider text-white">
                  {PROFILE_FROM_PDF.name}
                </span>
                <span className="px-1.5 py-0.5 text-[10px] bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-bold">
                  {PROFILE_FROM_PDF.handle}
                </span>
              </div>
              <span className="text-[10px] text-sky-300/90">
                {PROFILE_FROM_PDF.role}
              </span>
            </div>

            {/* Pixel Hearts from PDF Page 9-10 */}
            <div className="flex items-center gap-0.5 pl-2 border-l border-white/15" title="Curiosity HP">
              {Array.from({ length: 5 }).map((_, i) => (
                <Heart
                  key={i}
                  className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow-[1px_1px_0px_#000]"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: World Controls */}
        <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              if (sfxEnabled) playMinecraftSfx('click');
              setHelloModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs border-2 border-amber-200 shadow-[3px_3px_0px_#000] cursor-pointer active:translate-y-0.5"
            title="Open Book & Quill (Shortcut: H)"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>1 PLAY = 1 HELLO</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (sfxEnabled) playMinecraftSfx('click');
              setBuildMode((b) => !b);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold border-2 shadow-[3px_3px_0px_#000] cursor-pointer active:translate-y-0.5 ${
              buildMode
                ? 'bg-emerald-500 text-black border-emerald-200'
                : 'bg-[#1e1e24]/90 text-gray-200 border-[#555566] hover:bg-[#2c2c36]'
            }`}
            title="Toggle Voxel Painter Build Mode (Shortcut: B)"
          >
            <Hammer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{buildMode ? 'BUILD: ON' : 'BUILD'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (sfxEnabled) playMinecraftSfx('click');
              setIsNight((n) => !n);
            }}
            className="flex items-center gap-1.5 px-2.5 py-2 bg-[#1e1e24]/90 hover:bg-[#2c2c36] text-amber-300 border-2 border-[#555566] shadow-[3px_3px_0px_#000] text-xs font-bold cursor-pointer active:translate-y-0.5"
            title="Toggle Minecraft Day / Night"
          >
            {isNight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isNight ? 'DAY' : 'NIGHT'}</span>
          </button>

          <button
            type="button"
            onClick={() => setResetCameraTrigger((n) => n + 1)}
            className="p-2 bg-[#1e1e24]/90 hover:bg-[#2c2c36] text-sky-300 border-2 border-[#555566] shadow-[3px_3px_0px_#000] cursor-pointer"
            title="Reset Camera Overview"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setSfxEnabled((s) => !s)}
            className="p-2 bg-[#1e1e24]/90 hover:bg-[#2c2c36] text-gray-200 border-2 border-[#555566] shadow-[3px_3px_0px_#000] cursor-pointer"
            title={sfxEnabled ? 'Mute 8-bit SFX' : 'Enable 8-bit SFX'}
          >
            {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setPanelOpen((o) => !o)}
            className="flex items-center gap-1 px-2.5 py-2 bg-[#1e1e24]/90 hover:bg-[#2c2c36] text-white border-2 border-[#555566] shadow-[3px_3px_0px_#000] text-xs font-bold cursor-pointer"
            title={panelOpen ? 'Hide HUD Panel' : 'Show HUD Panel'}
          >
            {panelOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{panelOpen ? 'HIDE' : 'MENU'}</span>
          </button>
        </div>
      </header>

      {/* ── Floating 3D Hover Tooltip ── */}
      <AnimatePresence>
        {hoverLabel && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 bg-[#120b24]/95 border-2 border-purple-400 shadow-[4px_4px_0px_#000] text-xs font-bold text-amber-300 tracking-wide"
          >
            {hoverLabel}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Achievement / XP Toast ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="fixed top-20 right-4 z-40 pointer-events-none flex items-center gap-2.5 px-4 py-2.5 bg-[#1f2937]/95 border-2 border-lime-400 shadow-[4px_4px_0px_#000] text-xs"
          >
            <Sparkles className="w-4 h-4 text-lime-400 shrink-0" />
            <span className="font-bold text-lime-200">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Left Docked Minecraft Contact & Profile Inspector ── */}
      <AnimatePresence>
        {panelOpen && (
          <motion.aside
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="fixed top-16 left-3 bottom-24 z-20 w-[calc(100vw-1.5rem)] sm:w-[375px] flex flex-col bg-[#161923]/92 backdrop-blur-md border-2 border-[#5b6478] shadow-[6px_6px_0px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Panel Header Banner (PDF Page 8 "LET'S COLLAB!" + Page 9 Sky Accent) */}
            <div className="px-4 py-3 bg-gradient-to-r from-[#1e293b] via-[#1f2d47] to-[#1e293b] border-b-2 border-[#475569]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-cyan-300 uppercase">
                    07 / SAY HELLO · VOXEL HUB
                  </p>
                  <h1 className="text-xl font-black tracking-tight text-amber-300 drop-shadow-[2px_2px_0px_#000]">
                    LET&apos;S COLLAB!
                  </h1>
                </div>
                <span className="px-2 py-1 text-[10px] font-black bg-pink-500/20 border border-pink-400 text-pink-200">
                  {PROFILE_FROM_PDF.arcadePrompt}
                </span>
              </div>

              {/* Tabs */}
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className={`py-1.5 text-[11px] font-black border-2 transition-colors cursor-pointer ${
                    activeTab === 'contact'
                      ? 'bg-emerald-500 text-black border-emerald-200'
                      : 'bg-black/40 text-gray-300 border-[#475569] hover:text-white'
                  }`}
                >
                  PRIZE: CONTACT (6)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`py-1.5 text-[11px] font-black border-2 transition-colors cursor-pointer ${
                    activeTab === 'profile'
                      ? 'bg-sky-400 text-black border-sky-100'
                      : 'bg-black/40 text-gray-300 border-[#475569] hover:text-white'
                  }`}
                >
                  PLAYER STATS
                </button>
              </div>
            </div>

            {/* Panel Body */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {activeTab === 'contact' ? (
                <>
                  {/* Active 3D Beacon Spotlight Card */}
                  <div
                    className="p-3.5 bg-black/55 border-2 shadow-[3px_3px_0px_#000]"
                    style={{ borderColor: selectedChannel.accentHex }}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span
                          className="inline-block px-1.5 py-0.5 text-[10px] font-black text-black mb-1"
                          style={{ backgroundColor: selectedChannel.accentHex }}
                        >
                          SLOT 0{selectedChannel.slot} · {selectedChannel.label}
                        </span>
                        <h2 className="text-sm font-black text-white">
                          {selectedChannel.blockName}
                        </h2>
                      </div>
                      <div
                        className="p-2 border border-white/20 bg-white/5"
                        style={{ color: selectedChannel.accentHex }}
                      >
                        {getChannelIcon(selectedChannel.id, 'w-5 h-5')}
                      </div>
                    </div>

                    <p className="text-xs font-bold text-amber-200 break-all mb-1.5">
                      {selectedChannel.displayValue}
                    </p>
                    <p className="text-[11px] text-gray-300 leading-relaxed mb-3">
                      {selectedChannel.description}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {selectedChannel.href && (
                        <a
                          href={selectedChannel.href}
                          target={selectedChannel.external ? '_blank' : undefined}
                          rel={selectedChannel.external ? 'noreferrer' : undefined}
                          onClick={() => awardXp(10, `Opened ${selectedChannel.label}`)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-black text-black border-2 border-white/70 shadow-[2px_2px_0px_#000] transition-transform active:translate-y-0.5"
                          style={{ backgroundColor: selectedChannel.accentHex }}
                        >
                          <span>{selectedChannel.badgeText}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {selectedChannel.copyable && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              selectedChannel.id,
                              selectedChannel.value,
                              selectedChannel.label
                            )
                          }
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#2d3344] hover:bg-[#3b4259] text-white text-xs font-bold border-2 border-[#64748b] shadow-[2px_2px_0px_#000] cursor-pointer"
                        >
                          {copiedId === selectedChannel.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-lime-400" />
                              <span className="text-lime-300">COPIED</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>COPY</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* All 6 Channels from PDF Page 8 */}
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      ALL CONTACT CHANNELS (CLICK OR PRESS 1-6)
                    </p>
                    <div className="space-y-1.5">
                      {CONTACT_CHANNELS.map((ch) => {
                        const active = ch.id === selectedId;
                        return (
                          <div
                            key={ch.id}
                            onClick={() => handleSelectChannel(ch.id)}
                            className={`flex items-center gap-2.5 p-2 border-2 transition-all cursor-pointer ${
                              active
                                ? 'bg-white/12 border-amber-300'
                                : 'bg-black/35 border-[#334155] hover:border-gray-400 hover:bg-white/5'
                            }`}
                          >
                            <div
                              className="w-7 h-7 shrink-0 flex items-center justify-center border border-white/20"
                              style={{
                                backgroundColor: `${ch.accentHex}26`,
                                color: ch.accentHex,
                              }}
                            >
                              {getChannelIcon(ch.id, 'w-3.5 h-3.5')}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-black text-gray-400">
                                  [{ch.slot}] {ch.label}
                                </span>
                              </div>
                              <p className="text-[11px] font-bold text-white truncate">
                                {ch.displayValue}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopy(ch.id, ch.value, ch.label);
                              }}
                              className="p-1.5 text-gray-300 hover:text-amber-300 cursor-pointer"
                              title={`Copy ${ch.label}`}
                            >
                              {copiedId === ch.id ? (
                                <Check className="w-3.5 h-3.5 text-lime-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                /* Tab 2: PDF-Inspired Player Profile & Manifesto */
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-black/45 border-2 border-sky-400/60">
                    <p className="text-[10px] font-black text-sky-300 uppercase mb-1">
                      ABOUT THE BUILDER
                    </p>
                    <p className="text-white font-bold mb-1">{PROFILE_FROM_PDF.name}</p>
                    <p className="text-[11px] text-amber-200 mb-1.5">
                      {PROFILE_FROM_PDF.education}
                    </p>
                    <p className="text-[11px] text-gray-300 leading-relaxed">
                      {PROFILE_FROM_PDF.about}
                    </p>
                  </div>

                  {/* Stats Grid (PDF Page 2 & 9) */}
                  <div className="grid grid-cols-2 gap-2">
                    {PROFILE_FROM_PDF.stats.map((stat) => (
                      <div
                        key={stat.label}
                        className="p-2.5 bg-black/50 border-2 border-[#475569]"
                      >
                        <div className="text-base font-black text-amber-300">
                          {stat.value}
                        </div>
                        <div className="text-[9px] text-gray-300 tracking-wider">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Manifesto (PDF Page 7) */}
                  <div className="p-3 bg-[#1e1429]/80 border-2 border-rose-400/70">
                    <p className="text-[10px] font-black text-rose-300 uppercase mb-1">
                      &ldquo;THE RULES&rdquo; // MANIFESTO
                    </p>
                    {PROFILE_FROM_PDF.manifesto.map((line) => (
                      <p key={line} className="text-[11px] font-bold text-white">
                        ✦ {line}
                      </p>
                    ))}
                  </div>

                  {/* Research Interests */}
                  <div className="p-3 bg-black/45 border-2 border-[#475569]">
                    <p className="text-[10px] font-black text-emerald-300 uppercase mb-1.5">
                      RESEARCH &amp; CRAFT
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PROFILE_FROM_PDF.researchInterests.map((item) => (
                        <span
                          key={item}
                          className="px-2 py-0.5 text-[10px] bg-emerald-500/15 border border-emerald-400/40 text-emerald-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Conferences & Leadership (PDF Page 6) */}
                  <div className="p-3 bg-black/45 border-2 border-[#475569] space-y-1">
                    <p className="text-[10px] font-black text-purple-300 uppercase mb-1">
                      STAGES &amp; SQUADS
                    </p>
                    {PROFILE_FROM_PDF.achievements.map((ach) => (
                      <p key={ach} className="text-[11px] text-gray-200">
                        • {ach}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Signature Footer Quote (PDF Pages 8 & 10) */}
            <div className="px-3.5 py-2.5 bg-black/75 border-t-2 border-[#475569] text-[10px] text-cyan-200/90 italic">
              &ldquo;{PROFILE_FROM_PDF.footerQuote}&rdquo;
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Bottom Minecraft XP Bar + Hotbar ── */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 max-w-[96vw]">
        {/* Controls hint pill */}
        <div className="hidden md:flex items-center gap-3 px-3 py-1 bg-black/70 border border-white/15 text-[10px] text-gray-300">
          <span>
            <strong className="text-amber-300">Drag</strong> Orbit ·{' '}
            <strong className="text-amber-300">Scroll</strong> Zoom
          </span>
          <span>•</span>
          <span>
            {buildMode ? (
              <>
                <strong className="text-emerald-300">Click</strong> Place Block ·{' '}
                <strong className="text-rose-300">Shift+Click</strong> Break
              </>
            ) : (
              <>
                <strong className="text-sky-300">Click Beacons</strong> or{' '}
                <strong className="text-sky-300">Keys 1–6</strong> Inspect Contact
              </>
            )}
          </span>
          {placedCount > 0 && (
            <>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setClearVoxelsTrigger((n) => n + 1);
                  setPlacedCount(0);
                  showToast('Cleared custom voxel blocks');
                }}
                className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200 font-bold cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Clear ({placedCount})
              </button>
            </>
          )}
        </div>

        {/* Segmented Green Minecraft XP Bar (from PDF Page 10!) */}
        <div className="relative w-[340px] sm:w-[460px] flex flex-col items-center">
          <span className="text-xs font-black text-lime-400 drop-shadow-[1px_1px_0px_#000] -mb-1 z-10">
            {level}
          </span>
          <div
            className="w-full h-2.5 bg-[#111827]/95 border-2 border-black grid gap-[1px] p-[1px]"
            style={{ gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: totalSegments }).map((_, idx) => (
              <div
                key={idx}
                className={
                  idx < filledSegments
                    ? 'bg-gradient-to-b from-lime-300 to-green-600'
                    : 'bg-[#1f2937]'
                }
              />
            ))}
          </div>
        </div>

        {/* Hotbar: 6 Contact Slots + 3 Voxel Builder Quick Slots */}
        <div className="flex items-center gap-1 p-1.5 bg-[#1f2430]/95 border-2 border-[#64748b] shadow-[4px_4px_0px_#000] overflow-x-auto max-w-full">
          {CONTACT_CHANNELS.map((ch) => {
            const active = !buildMode && selectedId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setBuildMode(false);
                  handleSelectChannel(ch.id);
                }}
                title={`[${ch.slot}] ${ch.label}: ${ch.displayValue}`}
                className={`relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 flex flex-col items-center justify-center border-2 transition-transform cursor-pointer ${
                  active
                    ? 'bg-white/20 border-white scale-105 shadow-[0_0_12px_rgba(255,255,255,0.4)]'
                    : 'bg-[#0f172a]/85 border-[#475569] hover:border-gray-300'
                }`}
              >
                <span className="absolute top-0.5 left-1 text-[9px] font-bold text-gray-400">
                  {ch.slot}
                </span>
                <span style={{ color: ch.accentHex }}>
                  {getChannelIcon(ch.id, 'w-4 h-4')}
                </span>
                <span className="text-[8px] font-bold text-gray-200 mt-0.5 truncate max-w-[42px]">
                  {ch.label === 'BASED AT' ? 'VIT' : ch.label}
                </span>
              </button>
            );
          })}

          <div className="w-[2px] h-9 bg-[#475569] mx-0.5 shrink-0" />

          {/* Build Palette Quick Blocks */}
          {BUILD_BLOCK_PALETTE.map((block) => {
            const active = buildMode && activeBlockId === block.id;
            return (
              <button
                key={block.id}
                type="button"
                onClick={() => {
                  setBuildMode(true);
                  setActiveBlockId(block.id);
                  if (sfxEnabled) playMinecraftSfx('click');
                }}
                title={`Build Block: ${block.name}`}
                className={`relative w-10 h-11 sm:w-11 sm:h-12 shrink-0 flex flex-col items-center justify-center border-2 transition-transform cursor-pointer ${
                  active
                    ? 'bg-emerald-500/25 border-emerald-300 scale-105'
                    : 'bg-[#0f172a]/85 border-[#475569] hover:border-gray-300'
                }`}
              >
                <div
                  className="w-5 h-5 border border-black/60 shadow-[inset_0_-3px_0_rgba(0,0,0,0.35)]"
                  style={{
                    backgroundColor: block.color,
                    boxShadow: `inset 0 -4px 0 ${block.accent}`,
                  }}
                />
                <span className="text-[8px] text-gray-300 mt-0.5 truncate max-w-[38px]">
                  {block.id}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── "1 PLAY = 1 HELLO" Book & Quill Composer Modal ── */}
      <AnimatePresence>
        {helloModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setHelloModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#f4e4bc] text-[#2b1d0e] border-4 border-[#3e2712] shadow-[8px_8px_0px_#000] p-6"
            >
              <div className="flex items-start justify-between gap-3 border-b-2 border-[#c2a878] pb-3 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4 text-[#7c2d12]" />
                    <span className="text-[11px] font-black tracking-widest text-[#7c2d12] uppercase">
                      BOOK &amp; QUILL · 1 PLAY = 1 HELLO
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-[#1c1008]">
                    Send a Note to Pratha
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setHelloModalOpen(false)}
                  className="p-1 bg-[#3e2712] text-[#f4e4bc] hover:bg-[#5c3a1b] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-black uppercase text-[10px] mb-1">
                    Your Name / Gamertag
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Alex from Research Lab"
                    className="w-full px-3 py-2 bg-[#fff9ea] border-2 border-[#78552b] text-[#1c1008] focus:outline-none focus:border-[#0284c7]"
                  />
                </div>

                <div>
                  <label className="block font-black uppercase text-[10px] mb-1">
                    Quest Type
                  </label>
                  <select
                    value={questTopic}
                    onChange={(e) => setQuestTopic(e.target.value)}
                    className="w-full px-3 py-2 bg-[#fff9ea] border-2 border-[#78552b] text-[#1c1008] focus:outline-none"
                  >
                    <option>Research / AI-ML Collab</option>
                    <option>Computational Neuroscience / Connectomics</option>
                    <option>Three.js / WebGL / 3D Project</option>
                    <option>Minecraft Bedrock Add-on / Game Dev</option>
                    <option>Just Saying Hello!</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black uppercase text-[10px] mb-1">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    value={messageBody}
                    onChange={(e) => setMessageBody(e.target.value)}
                    placeholder="Ask a weird question, propose a build, or say hello..."
                    className="w-full px-3 py-2 bg-[#fff9ea] border-2 border-[#78552b] text-[#1c1008] focus:outline-none focus:border-[#0284c7]"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={mailtoHref}
                  onClick={() => {
                    awardXp(30, 'Achievement Unlocked: Hello Dispatched!');
                    setHelloModalOpen(false);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-xs border-2 border-[#052e16] shadow-[3px_3px_0px_#000]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>SIGN &amp; SEND EMAIL</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'hello-msg',
                      `To: prathasinghkharsan@gmail.com\nTopic: ${questTopic}\nFrom: ${
                        senderName || 'Visitor'
                      }\n\n${messageBody || 'Hello Pratha!'}`,
                      'Message'
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#3e2712] hover:bg-[#5c3a1b] text-[#f4e4bc] font-bold text-xs border-2 border-[#1c1008] shadow-[3px_3px_0px_#000] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>COPY TEXT</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
