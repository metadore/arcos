"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  FolderPlus,
  Grid,
  Info,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import RetroMagazine3D from './RetroMagazine3D';
import {
  ArtPlate,
  buildMagazineSheets,
  createPlateFromAsset,
} from './magazineData';

/**
 * Optional zero-redeploy remote art sync!
 * Set NEXT_PUBLIC_ART_GITHUB_REPO="Metadore/<your-art-repo>" (or "owner/repo/subfolder")
 * in .env.local or Vercel Environment Variables. Any image you upload to that GitHub repo
 * from your phone or browser will automatically appear in the 3D magazine live!
 */
const REMOTE_GITHUB_ART_SOURCE = process.env.NEXT_PUBLIC_ART_GITHUB_REPO ?? '';

const IMAGE_RE = /\.(png|jpe?g|webp|gif|avif)$/i;

interface ArtMagazineClientProps {
  initialPlates: ArtPlate[];
}

/** Synthesize a crisp vintage paper-turn rustle via filtered noise */
function playPaperFlipSound() {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const duration = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + duration);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch {
    // Ignore autoplay errors
  }
}

export default function ArtMagazineClient({
  initialPlates,
}: ArtMagazineClientProps) {
  const [plates, setPlates] = useState<ArtPlate[]>(initialPlates);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<'reading' | 'angled'>('reading');
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [hoverHint, setHoverHint] = useState<string | null>(null);
  const [activePlate, setActivePlate] = useState<ArtPlate | null>(null);
  const [showContactSheet, setShowContactSheet] = useState(false);
  const [showColophon, setShowColophon] = useState(false);

  // Sync optional remote GitHub art folder so new uploads appear without redeploying
  useEffect(() => {
    if (!REMOTE_GITHUB_ART_SOURCE) return;
    const parts = REMOTE_GITHUB_ART_SOURCE.split('/').filter(Boolean);
    if (parts.length < 2) return;

    const [owner, repo, ...subParts] = parts;
    const subPath = subParts.join('/');
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${subPath}`;

    let cancelled = false;
    fetch(apiUrl)
      .then((res) => (res.ok ? res.json() : []))
      .then((items: Array<{ name: string; type: string; download_url?: string }>) => {
        if (cancelled || !Array.isArray(items)) return;
        const remoteImgs = items.filter(
          (it) => it.type === 'file' && it.download_url && IMAGE_RE.test(it.name)
        );
        if (remoteImgs.length === 0) return;

        setPlates((prev) => {
          const existingUrls = new Set(prev.map((p) => p.image));
          const additions = remoteImgs
            .filter((it) => !existingUrls.has(it.download_url!))
            .map((it, i) =>
              createPlateFromAsset(it.name, it.download_url!, prev.length + i)
            );
          return additions.length > 0 ? [...prev, ...additions] : prev;
        });
      })
      .catch(() => {
        // Ignore network errors cleanly
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const sheets = useMemo(() => buildMagazineSheets(plates), [plates]);
  const totalSpreads = sheets.length;

  const flipNext = useCallback(() => {
    setCurrentSpread((prev) => {
      if (prev >= totalSpreads) return prev;
      if (sfxEnabled) playPaperFlipSound();
      return prev + 1;
    });
  }, [sfxEnabled, totalSpreads]);

  const flipPrev = useCallback(() => {
    setCurrentSpread((prev) => {
      if (prev <= 0) return prev;
      if (sfxEnabled) playPaperFlipSound();
      return prev - 1;
    });
  }, [sfxEnabled]);

  const jumpToSpread = useCallback(
    (idx: number) => {
      if (idx === currentSpread) return;
      if (sfxEnabled) playPaperFlipSound();
      setCurrentSpread(Math.max(0, Math.min(totalSpreads, idx)));
    },
    [currentSpread, sfxEnabled, totalSpreads]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePlate(null);
        setShowContactSheet(false);
        setShowColophon(false);
        return;
      }
      if (activePlate || showContactSheet || showColophon) return;
      if (e.key === 'ArrowRight') flipNext();
      else if (e.key === 'ArrowLeft') flipPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePlate, flipNext, flipPrev, showColophon, showContactSheet]);

  const visiblePlates = useMemo(() => {
    const list: ArtPlate[] = [];
    if (currentSpread > 0 && sheets[currentSpread - 1]) {
      list.push(...sheets[currentSpread - 1].back.plates);
    }
    if (currentSpread < totalSpreads && sheets[currentSpread]) {
      list.push(...sheets[currentSpread].front.plates);
    }
    return list;
  }, [currentSpread, sheets, totalSpreads]);

  const spreadTitle = useMemo(() => {
    if (currentSpread === 0) return 'FRONT COVER · ISSUE 07';
    if (currentSpread === totalSpreads) return 'BACK COVER · COLOPHON';
    const leftPage = sheets[currentSpread - 1]?.back.pageNumber ?? '02';
    const rightPage = sheets[currentSpread]?.front.pageNumber ?? '03';
    return `PAGES ${leftPage}–${rightPage} / ${String(totalSpreads * 2).padStart(2, '0')}`;
  }, [currentSpread, sheets, totalSpreads]);

  const activePlateIndex = activePlate
    ? plates.findIndex((p) => p.id === activePlate.id)
    : -1;

  return (
    <div className="relative w-full h-screen overflow-hidden select-none text-[#18202c]">
      {/* ── Retro Sunburst Collage Background (Last Uploaded Image) ── */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center scale-[1.01]"
        style={{ backgroundImage: "url('/images/art/magazine/bg-retro-sunburst.jpg')" }}
      />
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(24,32,44,0.08)_0%,rgba(24,32,44,0.42)_100%)] pointer-events-none" />

      {/* ── Full-Viewport Three.js 3D Retro Flipping Magazine ── */}
      <RetroMagazine3D
        key={sheets.length}
        sheets={sheets}
        currentSpread={currentSpread}
        cameraPreset={cameraPreset}
        onFlipNext={flipNext}
        onFlipPrev={flipPrev}
        onSelectPlate={(plate) => setActivePlate(plate)}
        onHoverHint={setHoverHint}
      />

      {/* ── Top Vintage Editorial Header ── */}
      <header className="fixed top-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <Link
            href="/"
            className="group flex items-center gap-2 px-4 py-2 bg-[#f6ecd7] hover:bg-white text-[#18202c] border-2 border-[#18202c] shadow-[3px_3px_0px_#18202c] text-xs font-black tracking-wider uppercase transition-transform active:translate-y-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>The Lab</span>
          </Link>

          <div className="hidden md:flex items-center gap-2.5 px-3.5 py-2 bg-[#18202c] text-[#f6ecd7] border-2 border-[#eab654] shadow-[3px_3px_0px_#000]">
            <span className="text-xs font-serif italic font-black tracking-wide text-[#3b9c89]">
              Reboot!
            </span>
            <span className="text-[10px] font-mono text-[#eab654]">
              PRATHA&apos;S 90s RETRO ZINE · ISSUE 07
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() =>
              setCameraPreset((p) => (p === 'reading' ? 'angled' : 'reading'))
            }
            className="flex items-center gap-1.5 px-3 py-2 bg-[#f6ecd7] hover:bg-white text-[#18202c] border-2 border-[#18202c] shadow-[3px_3px_0px_#18202c] text-xs font-bold cursor-pointer"
            title="Switch between Top-Down Reading and 3D Studio Desk Angle"
          >
            <Compass className="w-3.5 h-3.5 text-[#d94832]" />
            <span className="hidden sm:inline">
              {cameraPreset === 'reading' ? '3D ANGLE' : 'READ VIEW'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowContactSheet(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#3b9c89] hover:bg-[#46b09b] text-[#f6ecd7] border-2 border-[#18202c] shadow-[3px_3px_0px_#18202c] text-xs font-black cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{plates.length} PLATES</span>
          </button>

          <button
            type="button"
            onClick={() => setShowColophon(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#d94832] hover:bg-[#e85640] text-[#f6ecd7] border-2 border-[#18202c] shadow-[3px_3px_0px_#18202c] text-xs font-black cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">90s REBOOT</span>
          </button>

          <button
            type="button"
            onClick={() => setSfxEnabled((s) => !s)}
            className="p-2 bg-[#eab654] hover:bg-[#f2c468] text-[#18202c] border-2 border-[#18202c] shadow-[3px_3px_0px_#18202c] cursor-pointer"
            title={sfxEnabled ? 'Mute Page Flip SFX' : 'Enable Page Flip SFX'}
          >
            {sfxEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-700" />
            )}
          </button>
        </div>
      </header>

      {/* ── Floating Hover Hint ── */}
      <AnimatePresence>
        {hoverHint && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none px-3.5 py-1.5 bg-[#18202c]/95 text-[#f6ecd7] border-2 border-[#eab654] shadow-[3px_3px_0px_#000] text-xs font-mono"
          >
            {hoverHint}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bottom Magazine Flipping Dock ── */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[92vw]">
        {visiblePlates.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 px-2">
            {visiblePlates.map((plate) => (
              <button
                key={plate.id}
                type="button"
                onClick={() => setActivePlate(plate)}
                className="px-2.5 py-1 bg-[#18202c]/90 hover:bg-[#d94832] text-[#f6ecd7] border border-[#eab654]/70 text-[10px] font-mono font-bold transition-colors cursor-pointer"
              >
                PLATE {plate.plateNumber}: {plate.title}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5 p-1.5 bg-[#f6ecd7] border-2 border-[#18202c] shadow-[4px_4px_0px_#18202c] overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={flipPrev}
            disabled={currentSpread === 0}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-[#18202c] text-[#f6ecd7] disabled:opacity-35 hover:bg-[#d94832] text-xs font-black cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">PREV</span>
          </button>

          <div className="flex items-center gap-1 px-1">
            {Array.from({ length: totalSpreads + 1 }).map((_, idx) => {
              const label =
                idx === 0
                  ? 'CVR'
                  : idx === totalSpreads
                    ? 'END'
                    : `${idx * 2}-${idx * 2 + 1}`;
              const active = idx === currentSpread;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpToSpread(idx)}
                  className={`px-2 py-1 text-[10px] font-mono font-black border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#d94832] text-white border-[#18202c]'
                      : 'bg-white/80 text-[#18202c] border-[#18202c]/30 hover:bg-[#3b9c89] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <span className="hidden lg:inline px-2 text-[10px] font-mono font-bold text-[#18202c]/75 shrink-0">
            {spreadTitle}
          </span>

          <button
            type="button"
            onClick={flipNext}
            disabled={currentSpread === totalSpreads}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-[#18202c] text-[#f6ecd7] disabled:opacity-35 hover:bg-[#d94832] text-xs font-black cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <span className="hidden sm:inline">NEXT</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Artwork Plate Lightbox Modal ── */}
      <AnimatePresence>
        {activePlate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePlate(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 18, rotate: -1 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.92, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl bg-[#f6ecd7] border-4 border-[#18202c] shadow-[10px_10px_0px_#000] overflow-hidden grid grid-cols-1 md:grid-cols-12"
            >
              <div className="md:col-span-7 bg-[#18202c] p-4 flex items-center justify-center relative">
                <img
                  src={activePlate.image}
                  alt={activePlate.title}
                  className="max-h-[70vh] w-auto object-contain border-4 border-[#f6ecd7] shadow-2xl"
                />
                <span className="absolute top-6 left-6 px-2.5 py-1 bg-[#d94832] text-[#f6ecd7] text-xs font-mono font-black border border-[#18202c]">
                  PLATE {activePlate.plateNumber} / {plates.length}
                </span>
              </div>

              <div className="md:col-span-5 p-6 flex flex-col justify-between bg-[#f6ecd7]">
                <div>
                  <div className="flex items-start justify-between gap-2 border-b-2 border-[#18202c] pb-3 mb-4">
                    <div>
                      <p className="text-[10px] font-mono font-bold text-[#d94832] uppercase tracking-widest">
                        {activePlate.medium}
                      </p>
                      <h2 className="text-2xl font-serif font-black text-[#18202c] leading-tight">
                        {activePlate.title}
                      </h2>
                      <p className="text-xs font-mono text-gray-600 mt-0.5">
                        {activePlate.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePlate(null)}
                      className="p-1.5 bg-[#18202c] text-[#f6ecd7] hover:bg-[#d94832] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-3.5 bg-[#fef08a] border-2 border-[#eab654] mb-4">
                    <p className="text-sm font-serif italic text-[#18202c] leading-relaxed">
                      &ldquo;{activePlate.story}&rdquo;
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono font-black text-[#18202c] uppercase">
                      <BookOpen className="w-3.5 h-3.5 text-[#d94832]" />
                      <span>Curator&apos;s Note</span>
                    </div>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {activePlate.about}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t-2 border-[#18202c]/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx =
                        (activePlateIndex - 1 + plates.length) % plates.length;
                      setActivePlate(plates[prevIdx]);
                    }}
                    className="flex items-center gap-1 px-3 py-2 bg-[#18202c] text-[#f6ecd7] hover:bg-[#d94832] text-xs font-bold cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>PREV PLATE</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (activePlateIndex + 1) % plates.length;
                      setActivePlate(plates[nextIdx]);
                    }}
                    className="flex items-center gap-1 px-3 py-2 bg-[#18202c] text-[#f6ecd7] hover:bg-[#d94832] text-xs font-bold cursor-pointer"
                  >
                    <span>NEXT PLATE</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Contact Sheet (All Plates Index + Auto-Add Guide) Modal ── */}
      <AnimatePresence>
        {showContactSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowContactSheet(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 14 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[88vh] flex flex-col bg-[#f6ecd7] border-4 border-[#18202c] shadow-[10px_10px_0px_#000]"
            >
              <div className="flex items-center justify-between px-6 py-4 bg-[#eab654] border-b-4 border-[#18202c]">
                <div>
                  <p className="text-[10px] font-mono font-black tracking-widest uppercase text-[#d94832]">
                    90s RETRO REBOOT // AUTO-INDEXED ARCHIVE
                  </p>
                  <h2 className="text-2xl font-serif font-black text-[#18202c]">
                    All {plates.length} Art Plates
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowContactSheet(false)}
                  className="p-2 bg-[#18202c] text-[#f6ecd7] hover:bg-[#d94832] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Zero-Code Auto-Update Tip */}
              <div className="px-6 py-3 bg-[#3b9c89]/15 border-b-2 border-[#18202c]/20 flex items-start gap-3 text-xs">
                <FolderPlus className="w-4 h-4 text-[#3b9c89] shrink-0 mt-0.5" />
                <div className="text-[#18202c] leading-relaxed">
                  <strong>Auto-Updating Magazine:</strong> Drop any new{' '}
                  <code>.png</code> / <code>.jpg</code> / <code>.webp</code> into{' '}
                  <code>public/images/art/</code> (and optionally add custom titles in{' '}
                  <code>public/images/art/captions.json</code>) to generate new 3D pages
                  automatically—no code edits needed. For zero-redeploy live updates on
                  Vercel, set <code>NEXT_PUBLIC_ART_GITHUB_REPO=Metadore/your-art-repo</code>.
                </div>
              </div>

              <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {plates.map((plate) => (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => {
                      setShowContactSheet(false);
                      setActivePlate(plate);
                    }}
                    className="group text-left bg-white p-2.5 border-2 border-[#18202c] shadow-[3px_3px_0px_#18202c] hover:-translate-y-0.5 transition-transform cursor-pointer"
                  >
                    <div className="aspect-square bg-[#18202c] overflow-hidden mb-2">
                      <img
                        src={plate.image}
                        alt={plate.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <p className="text-[10px] font-mono font-bold text-[#d94832]">
                      NO. {plate.plateNumber}
                    </p>
                    <p className="text-xs font-serif font-black text-[#18202c] truncate">
                      {plate.title}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── "The Rules" Colophon Modal ── */}
      <AnimatePresence>
        {showColophon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowColophon(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 14 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-[#eab654] border-4 border-[#18202c] shadow-[10px_10px_0px_#000] p-7 text-[#18202c]"
            >
              <div className="flex items-start justify-between gap-4 border-b-2 border-[#18202c] pb-3 mb-4">
                <div>
                  <p className="text-[10px] font-mono font-black tracking-widest uppercase text-[#d94832]">
                    90s ERA RETRO ZINE · VOL. 01 · ISSUE 07
                  </p>
                  <h2 className="text-4xl font-serif italic font-black text-[#3b9c89] drop-shadow-[2px_2px_0px_#f6ecd7]">
                    PRATHA&apos;S REBOOT!
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowColophon(false)}
                  className="p-1.5 bg-[#18202c] text-[#f6ecd7] hover:bg-[#d94832] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#f6ecd7] border-2 border-[#18202c] p-5 space-y-3 mb-4">
                <p className="text-xl font-serif italic font-black text-[#d94832]">
                  &ldquo;The Rules — Retro Rewind&rdquo;
                </p>
                <p className="font-serif font-bold text-base leading-snug">
                  Ask weird questions. Build things to answer them. Ship the negative
                  results too.
                </p>
                <p className="text-xs leading-relaxed text-[#334155]">
                  Every portfolio has a personality. Mine runs on 90s zine colour, bold
                  serifs, late-night chemistry &amp; compiler doodles, and {plates.length}{' '}
                  auto-indexed plates—curated by Pratha Singh Kharsan (@Metadore), CSE
                  student at VIT Chennai.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span>Click pages to flip · Drag to orbit 3D binding</span>
                <Link
                  href="/contact"
                  className="px-3 py-1.5 bg-[#3b9c89] text-[#f6ecd7] border-2 border-[#18202c] font-black hover:bg-[#d94832] transition-colors"
                >
                  VISIT VOXEL CONTACT HUB →
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
