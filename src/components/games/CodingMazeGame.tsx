import { Play, RotateCcw, Shuffle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playSuccessChime } from '../../utils/soundFx';

const ROWS = 9;
const COLS = 15;
const START: [number, number] = [4, 1];
const GOAL: [number, number] = [4, 13];

type Algo = 'astar' | 'bfs';

function keyOf(r: number, c: number) {
  return `${r},${c}`;
}

export function CodingMazeGame() {
  const [walls, setWalls] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    [1, 2, 3, 4, 5, 6].forEach((r) => initial.add(keyOf(r, 5)));
    [2, 3, 4, 5, 6, 7].forEach((r) => initial.add(keyOf(r, 10)));
    return initial;
  });
  const [algo, setAlgo] = useState<Algo>('astar');
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [path, setPath] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState<{ visited: number; length: number } | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const toggleWall = (r: number, c: number) => {
    if (running) return;
    if ((r === START[0] && c === START[1]) || (r === GOAL[0] && c === GOAL[1])) return;
    const k = keyOf(r, c);
    setVisited(new Set());
    setPath(new Set());
    setStats(null);
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const generateRandomMaze = () => {
    clearTimers();
    setRunning(false);
    setVisited(new Set());
    setPath(new Set());
    setStats(null);
    const next = new Set<string>();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === START[0] && c === START[1]) || (r === GOAL[0] && c === GOAL[1])) continue;
        if (Math.random() < 0.28) next.add(keyOf(r, c));
      }
    }
    setWalls(next);
  };

  const resetGrid = () => {
    clearTimers();
    setRunning(false);
    setWalls(new Set());
    setVisited(new Set());
    setPath(new Set());
    setStats(null);
  };

  const runSolver = useCallback(() => {
    clearTimers();
    setVisited(new Set());
    setPath(new Set());
    setStats(null);
    setRunning(true);

    const startKey = keyOf(START[0], START[1]);
    const goalKey = keyOf(GOAL[0], GOAL[1]);

    const visitOrder: string[] = [];
    const parent = new Map<string, string>();
    const closed = new Set<string>();
    const gScore = new Map<string, number>([[startKey, 0]]);
    const open: Array<{ r: number; c: number; f: number }> = [
      {
        r: START[0],
        c: START[1],
        f: algo === 'astar' ? Math.abs(START[0] - GOAL[0]) + Math.abs(START[1] - GOAL[1]) : 0,
      },
    ];

    let found = false;
    while (open.length > 0) {
      if (algo === 'astar') {
        open.sort((a, b) => a.f - b.f);
      }
      const curr = open.shift()!;
      const currKey = keyOf(curr.r, curr.c);
      if (closed.has(currKey)) continue;
      closed.add(currKey);
      visitOrder.push(currKey);

      if (currKey === goalKey) {
        found = true;
        break;
      }

      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        const nr = curr.r + dr;
        const nc = curr.c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nk = keyOf(nr, nc);
        if (walls.has(nk) || closed.has(nk)) continue;

        const tentativeG = (gScore.get(currKey) ?? 0) + 1;
        if (!gScore.has(nk) || tentativeG < gScore.get(nk)!) {
          gScore.set(nk, tentativeG);
          parent.set(nk, currKey);
          const h = algo === 'astar' ? Math.abs(nr - GOAL[0]) + Math.abs(nc - GOAL[1]) : 0;
          open.push({ r: nr, c: nc, f: tentativeG + h });
        }
      }
    }

    const shortestPath: string[] = [];
    if (found) {
      let step: string | undefined = goalKey;
      while (step) {
        shortestPath.unshift(step);
        step = parent.get(step);
      }
    }

    visitOrder.forEach((k, idx) => {
      const t = window.setTimeout(() => {
        setVisited((prev) => new Set(prev).add(k));
        if (idx === visitOrder.length - 1) {
          if (found) {
            shortestPath.forEach((pk, pIdx) => {
              const pt = window.setTimeout(() => {
                setPath((prev) => new Set(prev).add(pk));
                if (pIdx === shortestPath.length - 1) {
                  setRunning(false);
                  setStats({ visited: visitOrder.length, length: shortestPath.length - 1 });
                  playSuccessChime();
                }
              }, pIdx * 24);
              timersRef.current.push(pt);
            });
          } else {
            setRunning(false);
            setStats({ visited: visitOrder.length, length: 0 });
          }
        }
      }, idx * 14);
      timersRef.current.push(t);
    });
  }, [algo, walls]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setAlgo('astar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              algo === 'astar'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            A* Heuristic
          </button>
          <button
            type="button"
            onClick={() => setAlgo('bfs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              algo === 'bfs'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Breadth-First
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={generateRandomMaze}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-500 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Randomize</span>
          </button>
          <button
            type="button"
            onClick={resetGrid}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-500 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={runSolver}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white disabled:opacity-50 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{running ? 'Solving...' : 'Run Solver'}</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <div
          className="grid gap-1 mx-auto min-w-[480px] max-w-[660px]"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: ROWS }).map((_, r) =>
            Array.from({ length: COLS }).map((__, c) => {
              const k = keyOf(r, c);
              const isStart = r === START[0] && c === START[1];
              const isGoal = r === GOAL[0] && c === GOAL[1];
              const isWall = walls.has(k);
              const isPath = path.has(k);
              const isVisited = visited.has(k);

              let cellClass =
                'bg-zinc-100 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-blue-500';
              if (isWall) cellClass = 'bg-zinc-800 dark:bg-zinc-300 border-zinc-800 dark:border-zinc-300';
              else if (isStart) cellClass = 'bg-emerald-600 text-white border-emerald-600';
              else if (isGoal) cellClass = 'bg-rose-600 text-white border-rose-600';
              else if (isPath) cellClass = 'bg-amber-400 border-amber-400';
              else if (isVisited) cellClass = 'bg-blue-500/30 border-blue-500/40';

              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => toggleWall(r, c)}
                  aria-label={`Grid cell ${r + 1}, ${c + 1}`}
                  className={`aspect-square rounded border text-[10px] font-mono font-bold flex items-center justify-center transition-colors duration-150 ${cellClass}`}
                >
                  {isStart ? 'S' : isGoal ? 'T' : ''}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span>Click cells to toggle obstacle walls between Start (S) and Target (T).</span>
        {stats && (
          <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
            Visited: {stats.visited} nodes · Shortest path:{' '}
            {stats.length > 0 ? `${stats.length} steps` : 'Blocked'}
          </span>
        )}
      </div>
    </div>
  );
}
