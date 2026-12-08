import {
  Atom,
  Bike,
  Calculator,
  Code,
  Crown,
  FlaskConical,
  Guitar,
  Radio,
  Sigma,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { HOBBIES_LIST, HobbyId } from '../data/portfolioData';
import { CalculusVisualizer } from './games/CalculusVisualizer';
import { ChemistryLab } from './games/ChemistryLab';
import { ChessGame } from './games/ChessGame';
import { CodingMazeGame } from './games/CodingMazeGame';
import { CyclingSimulator } from './games/CyclingSimulator';
import { GuitarStudio } from './games/GuitarStudio';
import { MathExplorer } from './games/MathExplorer';
import { MorseTelegraph } from './games/MorseTelegraph';
import { PhysicsSandbox } from './games/PhysicsSandbox';

const HOBBY_ICONS: Record<HobbyId, typeof Crown> = {
  chess: Crown,
  guitar: Guitar,
  coding: Code,
  cycling: Bike,
  morse: Radio,
  mathematics: Sigma,
  calculus: Calculator,
  physics: Atom,
  chemistry: FlaskConical,
};

function HobbyCardPreview({ id }: { id: HobbyId }) {
  switch (id) {
    case 'chess':
      return (
        <div className="grid grid-cols-4 grid-rows-2 w-24 h-12 rounded overflow-hidden border border-zinc-300 dark:border-zinc-700">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const dark = (Math.floor(i / 4) + (i % 4)) % 2 === 1;
            return (
              <div
                key={i}
                className={`flex items-center justify-center text-xs ${
                  dark
                    ? 'bg-[#6F826A] text-white'
                    : 'bg-[#EAE4D7] text-zinc-900'
                }`}
              >
                {i === 1 ? '♞' : i === 6 ? '♔' : ''}
              </div>
            );
          })}
        </div>
      );
    case 'guitar':
      return (
        <svg viewBox="0 0 96 42" className="w-24 h-11" aria-hidden="true">
          {[8, 16, 24, 32].map((y) => (
            <line key={y} x1="4" y1={y} x2="92" y2={y} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1.5" />
          ))}
          {[24, 52, 78].map((x) => (
            <line key={x} x1={x} y1="4" x2={x} y2="38" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth="1.2" />
          ))}
          <circle cx="38" cy="16" r="3.5" className="fill-blue-600 dark:fill-blue-400" />
          <circle cx="65" cy="24" r="3.5" className="fill-blue-600 dark:fill-blue-400" />
        </svg>
      );
    case 'coding':
      return (
        <div className="grid grid-cols-5 gap-1 w-24">
          {[1, 0, 0, 2, 0, 1, 1, 0, 2, 0, 0, 0, 2, 2, 3].map((v, idx) => (
            <span
              key={idx}
              className={`h-3 rounded-xs ${
                v === 1
                  ? 'bg-zinc-800 dark:bg-zinc-300'
                  : v === 2
                  ? 'bg-blue-600 dark:bg-blue-400'
                  : v === 3
                  ? 'bg-emerald-500'
                  : 'bg-zinc-200 dark:bg-zinc-800'
              }`}
            />
          ))}
        </div>
      );
    case 'morse':
      return (
        <div className="font-mono text-sm tracking-widest text-blue-600 dark:text-blue-400">
          · − · · / − − −
        </div>
      );
    case 'calculus':
      return (
        <svg viewBox="0 0 96 42" className="w-24 h-11" aria-hidden="true">
          <path d="M 6 36 Q 42 4, 90 12" fill="none" className="stroke-zinc-800 dark:stroke-zinc-200" strokeWidth="2" />
          <line x1="22" y1="30" x2="74" y2="8" className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="48" cy="19" r="3" className="fill-blue-600 dark:fill-blue-400" />
        </svg>
      );
    case 'physics':
      return (
        <svg viewBox="0 0 96 42" className="w-24 h-11" aria-hidden="true">
          <path d="M 8 36 Q 48 -4, 88 36" fill="none" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="52" cy="14" r="3.5" className="fill-blue-600 dark:fill-blue-400" />
          <rect x="78" y="34" width="12" height="4" rx="1" className="fill-rose-500" />
        </svg>
      );
    default:
      return (
        <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
          Interactive Lab
        </div>
      );
  }
}

export function HobbiesSection() {
  const [activeHobbyId, setActiveHobbyId] = useState<HobbyId>('chess');
  const [modalHobbyId, setModalHobbyId] = useState<HobbyId | null>(null);

  useEffect(() => {
    if (!modalHobbyId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalHobbyId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalHobbyId]);

  const activeHobbyMeta = HOBBIES_LIST.find((h) => h.id === (modalHobbyId || activeHobbyId))!;

  const renderSandbox = (id: HobbyId) => {
    switch (id) {
      case 'chess':
        return <ChessGame />;
      case 'guitar':
        return <GuitarStudio />;
      case 'coding':
        return <CodingMazeGame />;
      case 'cycling':
        return <CyclingSimulator />;
      case 'morse':
        return <MorseTelegraph />;
      case 'mathematics':
        return <MathExplorer />;
      case 'calculus':
        return <CalculusVisualizer />;
      case 'physics':
        return <PhysicsSandbox />;
      case 'chemistry':
        return <ChemistryLab />;
    }
  };

  return (
    <section
      id="hobbies"
      className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Hobbies &amp; Interactive Mini-Games
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Nine interactive cards—from playable chess to acoustics and STEM labs.
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setModalHobbyId('chess')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
        >
          <Crown className="w-4 h-4" />
          <span>Quick Play Chess</span>
        </button>
      </div>

      {/* 9 Interactive Hobby Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {HOBBIES_LIST.map((hobby) => {
          const Icon = HOBBY_ICONS[hobby.id];
          const isSelectedInline = activeHobbyId === hobby.id;
          return (
            <div
              key={hobby.id}
              data-cursor="play"
              onClick={() => {
                setActiveHobbyId(hobby.id);
                setModalHobbyId(hobby.id);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveHobbyId(hobby.id);
                  setModalHobbyId(hobby.id);
                }
              }}
              className={`group cursor-pointer rounded-2xl border p-6 flex flex-col justify-between space-y-5 transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                isSelectedInline
                  ? 'border-blue-600/60 bg-white dark:bg-zinc-900'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <HobbyCardPreview id={hobby.id} />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{hobby.discipline}</span>
                    <span aria-hidden="true">·</span>
                    <span>{hobby.highlight}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {hobby.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {hobby.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {hobby.actionLabel}
                </span>
                <span className="text-xs font-mono text-zinc-400 group-hover:translate-x-0.5 transition-transform">
                  →
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Featured Embedded Live Chess Arena right below cards so visitors can also play immediately without opening a modal */}
      <div className="mt-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Live Interactive Arena
            </p>
            <h3 className="font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {activeHobbyMeta.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {HOBBIES_LIST.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setActiveHobbyId(h.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  activeHobbyId === h.id
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {h.title.replace(' Arena', '').replace('Acoustic ', '').replace('Algorithmic ', '').replace('Road ', '')}
              </button>
            ))}
          </div>
        </div>

        {renderSandbox(activeHobbyId)}
      </div>

      {/* Focused Modal Sandbox when clicking any card */}
      {modalHobbyId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hobby-modal-title"
          onClick={() => setModalHobbyId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {activeHobbyMeta.discipline} · {activeHobbyMeta.highlight}
                </p>
                <h3
                  id="hobby-modal-title"
                  className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50"
                >
                  {activeHobbyMeta.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalHobbyId(null)}
                aria-label="Close interactive lab"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">{renderSandbox(modalHobbyId)}</div>
          </div>
        </div>
      )}
    </section>
  );
}
