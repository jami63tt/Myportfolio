import { ArrowUpRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProjectWork, WORKS_DATA } from '../data/portfolioData';

type FilterCategory = 'All' | 'Full-Stack' | 'Systems' | 'Interactive';

const FILTER_OPTIONS: FilterCategory[] = ['All', 'Full-Stack', 'Systems', 'Interactive'];

function WorkDiagram({ variant }: { variant: 'pipeline' | 'telemetry' }) {
  if (variant === 'pipeline') {
    return (
      <div className="w-full h-full bg-zinc-100 dark:bg-zinc-950 p-6 flex flex-col justify-center">
        <svg viewBox="0 0 420 220" className="w-full h-auto" aria-hidden="true">
          <rect x="20" y="75" width="90" height="70" rx="10" className="fill-white dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="65" y="106" textAnchor="middle" className="fill-zinc-800 dark:fill-zinc-200 text-[11px] font-semibold">Webhook In</text>
          <text x="65" y="124" textAnchor="middle" className="fill-zinc-500 text-[9px] font-mono">Idempotent</text>

          <line x1="110" y1="110" x2="160" y2="110" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2" strokeDasharray="4 4" />

          <rect x="160" y="60" width="100" height="100" rx="12" className="fill-blue-600/10 stroke-blue-600 dark:stroke-blue-400" strokeWidth="1.5" />
          <text x="210" y="104" textAnchor="middle" className="fill-blue-700 dark:fill-blue-300 text-[11px] font-semibold">Ledger Core</text>
          <text x="210" y="122" textAnchor="middle" className="fill-zinc-500 text-[9px] font-mono">Double-Entry</text>

          <line x1="260" y1="110" x2="310" y2="110" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2" strokeDasharray="4 4" />

          <rect x="310" y="75" width="90" height="70" rx="10" className="fill-white dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="355" y="106" textAnchor="middle" className="fill-zinc-800 dark:fill-zinc-200 text-[11px] font-semibold">Settlement</text>
          <text x="355" y="124" textAnchor="middle" className="fill-zinc-500 text-[9px] font-mono">Audit Log</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-zinc-100 dark:bg-zinc-950 p-6 flex flex-col justify-center">
      <svg viewBox="0 0 420 220" className="w-full h-auto" aria-hidden="true">
        <path
          d="M 20 110 Q 70 30, 120 110 T 220 110 T 320 110 T 400 110"
          fill="none"
          className="stroke-blue-600 dark:stroke-blue-400"
          strokeWidth="2.5"
        />
        <path
          d="M 20 110 Q 70 65, 120 110 T 220 110 T 320 110 T 400 110"
          fill="none"
          className="stroke-zinc-400 dark:stroke-zinc-600"
          strokeWidth="1.5"
        />
        <line x1="20" y1="110" x2="400" y2="110" className="stroke-zinc-300 dark:stroke-zinc-800" strokeWidth="1" />
        <circle cx="120" cy="110" r="4" className="fill-blue-600 dark:fill-blue-400" />
        <circle cx="220" cy="110" r="4" className="fill-blue-600 dark:fill-blue-400" />
        <circle cx="320" cy="110" r="4" className="fill-blue-600 dark:fill-blue-400" />
      </svg>
    </div>
  );
}

export function WorksSection() {
  const [filter, setFilter] = useState<FilterCategory>('All');
  const [selectedWork, setSelectedWork] = useState<ProjectWork | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedWork) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedWork(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedWork]);

  const filteredWorks =
    filter === 'All' ? WORKS_DATA : WORKS_DATA.filter((w) => w.category === filter);

  return (
    <section
      id="works"
      className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800"
    >
      {/* Header + Segmented Filter Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">Selected Works</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Production systems engineered for speed, reliability, and tactile clarity.
          </h2>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start md:self-auto"
          role="tablist"
          aria-label="Filter portfolio projects"
        >
          {FILTER_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filter === cat}
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === cat
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Works Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredWorks.map((work) => {
          const isBroken = failedImages[work.id];
          return (
            <article
              key={work.id}
              data-cursor="view"
              onClick={() => setSelectedWork(work)}
              className="group cursor-pointer rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
                {work.image && !isBroken ? (
                  <img
                    src={work.image}
                    alt={work.imageAlt || work.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [work.id]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <WorkDiagram variant={work.accentDiagram || 'pipeline'} />
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  {/* Zero-pill unboxed metadata */}
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{work.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{work.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{work.role}</span>
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {work.title}
                    </h3>
                    <ArrowUpRight className="w-5 h-5 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 transition-colors" />
                  </div>

                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {work.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  <span>{work.stack.join(' · ')}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Case Study Lightbox Modal */}
      {selectedWork && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="work-modal-title"
          onClick={() => setSelectedWork(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{selectedWork.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedWork.year}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWork(null)}
                aria-label="Close case study"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h3
                  id="work-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50"
                >
                  {selectedWork.title}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  {selectedWork.role} · {selectedWork.liveDemoNote}
                </p>
              </div>

              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
                {selectedWork.image && !failedImages[selectedWork.id] ? (
                  <img
                    src={selectedWork.image}
                    alt={selectedWork.imageAlt || selectedWork.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <WorkDiagram variant={selectedWork.accentDiagram || 'pipeline'} />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Challenge</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {selectedWork.challenge}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Architecture</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {selectedWork.architecture}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Measured Outcome</p>
                  <p className="text-sm text-zinc-800 dark:text-zinc-100 font-medium leading-relaxed">
                    {selectedWork.outcome}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  Stack: {selectedWork.stack.join(' · ')}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedWork(null)}
                  className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
