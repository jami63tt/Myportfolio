import { Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { playSuccessChime } from '../../utils/soundFx';

interface Term {
  formula: string;
  atoms: Record<string, number>;
}

interface ReactionPuzzle {
  id: string;
  name: string;
  reactants: Term[];
  products: Term[];
}

const REACTIONS: ReactionPuzzle[] = [
  {
    id: 'methane',
    name: 'Methane Combustion',
    reactants: [
      { formula: 'CH₄', atoms: { C: 1, H: 4 } },
      { formula: 'O₂', atoms: { O: 2 } },
    ],
    products: [
      { formula: 'CO₂', atoms: { C: 1, O: 2 } },
      { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    ],
  },
  {
    id: 'haber',
    name: 'Haber Ammonia Synthesis',
    reactants: [
      { formula: 'N₂', atoms: { N: 2 } },
      { formula: 'H₂', atoms: { H: 2 } },
    ],
    products: [{ formula: 'NH₃', atoms: { N: 1, H: 3 } }],
  },
  {
    id: 'thermite',
    name: 'Thermite Redox',
    reactants: [
      { formula: 'Fe₂O₃', atoms: { Fe: 2, O: 3 } },
      { formula: 'Al', atoms: { Al: 1 } },
    ],
    products: [
      { formula: 'Fe', atoms: { Fe: 1 } },
      { formula: 'Al₂O₃', atoms: { Al: 2, O: 3 } },
    ],
  },
];

export function ChemistryLab() {
  const [reactionIdx, setReactionIdx] = useState(0);
  const puzzle = REACTIONS[reactionIdx];

  const [reactantCoeffs, setReactantCoeffs] = useState<number[]>(() =>
    puzzle.reactants.map(() => 1)
  );
  const [productCoeffs, setProductCoeffs] = useState<number[]>(() =>
    puzzle.products.map(() => 1)
  );
  const [solvedCount, setSolvedCount] = useState(0);
  const [celebrated, setCelebrated] = useState(false);

  const selectPuzzle = (idx: number) => {
    setReactionIdx(idx);
    setReactantCoeffs(REACTIONS[idx].reactants.map(() => 1));
    setProductCoeffs(REACTIONS[idx].products.map(() => 1));
    setCelebrated(false);
  };

  const atomSummary = useMemo(() => {
    const left: Record<string, number> = {};
    const right: Record<string, number> = {};
    const allElements = new Set<string>();

    puzzle.reactants.forEach((t, i) => {
      const c = reactantCoeffs[i] || 1;
      Object.entries(t.atoms).forEach(([el, count]) => {
        allElements.add(el);
        left[el] = (left[el] || 0) + count * c;
      });
    });

    puzzle.products.forEach((t, i) => {
      const c = productCoeffs[i] || 1;
      Object.entries(t.atoms).forEach(([el, count]) => {
        allElements.add(el);
        right[el] = (right[el] || 0) + count * c;
      });
    });

    const elements = Array.from(allElements);
    const balanced = elements.every((el) => (left[el] || 0) === (right[el] || 0));

    return { elements, left, right, balanced };
  }, [productCoeffs, puzzle, reactantCoeffs]);

  const updateCoeff = (side: 'left' | 'right', idx: number, delta: number) => {
    const updater = (arr: number[]) =>
      arr.map((v, i) => (i === idx ? Math.max(1, Math.min(9, v + delta)) : v));
    if (side === 'left') {
      setReactantCoeffs(updater);
    } else {
      setProductCoeffs(updater);
    }
    setCelebrated(false);
  };

  if (atomSummary.balanced && !celebrated) {
    setCelebrated(true);
    setSolvedCount((c) => c + 1);
    playSuccessChime();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {REACTIONS.map((rxn, idx) => (
            <button
              key={rxn.id}
              type="button"
              onClick={() => selectPuzzle(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                reactionIdx === idx
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {rxn.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono tabular-nums text-zinc-500">
            Solved: {solvedCount}
          </span>
          <button
            type="button"
            onClick={() => selectPuzzle(reactionIdx)}
            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Equation Builder */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-6 flex flex-wrap items-center justify-center gap-4">
        {puzzle.reactants.map((term, idx) => (
          <div key={term.formula} className="flex items-center gap-3">
            {idx > 0 && <span className="text-lg font-mono text-zinc-400">+</span>}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={() => updateCoeff('left', idx, 1)}
                  aria-label={`Increase ${term.formula}`}
                  className="w-6 h-6 rounded flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <span className="font-mono text-base font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {reactantCoeffs[idx]}
                </span>
                <button
                  type="button"
                  onClick={() => updateCoeff('left', idx, -1)}
                  aria-label={`Decrease ${term.formula}`}
                  className="w-6 h-6 rounded flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                >
                  <Minus className="w-3 h-3" />
                </button>
              </div>
              <span className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-100">
                {term.formula}
              </span>
            </div>
          </div>
        ))}

        <span className="text-xl font-mono text-zinc-500 px-2">→</span>

        {puzzle.products.map((term, idx) => (
          <div key={term.formula} className="flex items-center gap-3">
            {idx > 0 && <span className="text-lg font-mono text-zinc-400">+</span>}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={() => updateCoeff('right', idx, 1)}
                  aria-label={`Increase ${term.formula}`}
                  className="w-6 h-6 rounded flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <span className="font-mono text-base font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {productCoeffs[idx]}
                </span>
                <button
                  type="button"
                  onClick={() => updateCoeff('right', idx, -1)}
                  aria-label={`Decrease ${term.formula}`}
                  className="w-6 h-6 rounded flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                >
                  <Minus className="w-3 h-3" />
                </button>
              </div>
              <span className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-100">
                {term.formula}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Atom Balance Table */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {atomSummary.elements.map((el) => {
          const l = atomSummary.left[el] || 0;
          const r = atomSummary.right[el] || 0;
          const eq = l === r;
          return (
            <div
              key={el}
              className={`rounded-xl border p-3 text-center ${
                eq
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950'
              }`}
            >
              <p className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Element {el}
              </p>
              <p className="text-xs font-mono tabular-nums mt-1 text-zinc-600 dark:text-zinc-300">
                Left {l} · Right {r}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs">
        {atomSummary.balanced ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
            <Check className="w-4 h-4" />
            <span>Stoichiometrically Balanced!</span>
          </span>
        ) : (
          <span className="text-zinc-500 dark:text-zinc-400">
            Adjust stoichiometric coefficients until both sides match.
          </span>
        )}
      </div>
    </div>
  );
}
