import { useMemo, useState } from 'react';
import { playSuccessChime } from '../../utils/soundFx';

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

function factorize(n: number): number[] {
  if (n < 2) return [];
  const factors: number[] = [];
  let rem = n;
  for (let d = 2; d * d <= rem; d++) {
    while (rem % d === 0) {
      factors.push(d);
      rem /= d;
    }
  }
  if (rem > 1) factors.push(rem);
  return factors;
}

function generateUlamSpiral(size: number) {
  const grid: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  let x = Math.floor(size / 2);
  let y = Math.floor(size / 2);
  let num = 1;
  let stepLen = 1;
  const dirs = [
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 0],
  ];
  let dirIdx = 0;

  grid[x][y] = num++;
  while (num <= size * size) {
    for (let repeat = 0; repeat < 2; repeat++) {
      const [dx, dy] = dirs[dirIdx % 4];
      for (let s = 0; s < stepLen; s++) {
        x += dx;
        y += dy;
        if (x >= 0 && x < size && y >= 0 && y < size && num <= size * size) {
          grid[x][y] = num++;
        }
      }
      dirIdx++;
    }
    stepLen++;
  }
  return grid;
}

export function MathExplorer() {
  const spiral = useMemo(() => generateUlamSpiral(11), []);
  const [selectedNum, setSelectedNum] = useState<number>(41);
  const [modulo, setModulo] = useState<number>(6);

  // Quick Prime Challenge mini-game
  const [challengeNum, setChallengeNum] = useState<number>(97);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string>('Is this integer prime or composite?');

  const factors = useMemo(() => factorize(selectedNum), [selectedNum]);
  const selectedIsPrime = isPrime(selectedNum);

  const nextChallenge = () => {
    const candidates = [29, 39, 43, 51, 53, 57, 61, 63, 67, 73, 77, 83, 87, 89, 91, 97, 101, 111, 113];
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    setChallengeNum(next);
  };

  const handleGuess = (guessPrime: boolean) => {
    const actual = isPrime(challengeNum);
    if (guessPrime === actual) {
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
      setFeedback(`Correct — ${challengeNum} is ${actual ? 'Prime' : `Composite (${factorize(challengeNum).join(' × ')})`}`);
      playSuccessChime();
    } else {
      setStreak(0);
      setFeedback(`Not quite — ${challengeNum} is ${actual ? 'Prime' : `Composite (${factorize(challengeNum).join(' × ')})`}`);
    }
    nextChallenge();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Ulam Prime Spiral */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Ulam Prime Spiral (1–121)
          </h4>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Highlighted cells = Prime numbers
          </span>
        </div>

        <div className="grid grid-cols-11 gap-1 max-w-[420px]">
          {spiral.flat().map((num) => {
            const prime = isPrime(num);
            const active = selectedNum === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setSelectedNum(num)}
                className={`aspect-square rounded text-[10px] font-mono tabular-nums flex items-center justify-center border transition-transform ${
                  active
                    ? 'ring-2 ring-amber-400 scale-105 z-10'
                    : ''
                } ${
                  prime
                    ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                    : 'bg-zinc-100 dark:bg-zinc-950 text-zinc-500 dark:text-zinc-500 border-zinc-200 dark:border-zinc-800 hover:border-blue-400'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inspector + Prime Sprint Mini-Game */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Inspected Integer</span>
            <span className="font-mono text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {selectedNum}
            </span>
          </div>
          <div className="text-xs space-y-1.5 text-zinc-700 dark:text-zinc-300">
            <p>
              Classification:{' '}
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {selectedNum === 1 ? 'Unit' : selectedIsPrime ? 'Prime' : 'Composite'}
              </span>
            </p>
            <p className="font-mono tabular-nums">
              Factors: {factors.length ? factors.join(' × ') : '1'}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <span>
                {selectedNum} mod {modulo} ={' '}
                <strong className="font-mono">{selectedNum % modulo}</strong>
              </span>
              <input
                type="range"
                min={2}
                max={12}
                value={modulo}
                onChange={(e) => setModulo(Number(e.target.value))}
                className="w-24 accent-blue-600"
                aria-label="Modulo base"
              />
            </div>
          </div>
        </div>

        {/* Prime Sprint Mini-Game */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Prime Sprint Mini-Game
            </span>
            <span className="font-mono tabular-nums text-zinc-500">
              Score: {score} · Streak: {streak}
            </span>
          </div>

          <div className="text-center py-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <p className="font-display text-3xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {challengeNum}
            </p>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 min-h-4">{feedback}</p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleGuess(true)}
              className="py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              Prime
            </button>
            <button
              type="button"
              onClick={() => handleGuess(false)}
              className="py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-xs font-semibold hover:border-blue-500 transition-colors"
            >
              Composite
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
