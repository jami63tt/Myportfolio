import { useMemo, useState } from 'react';

type FnId = 'quadratic' | 'sine' | 'cubic';

const FUNCTIONS: Record<
  FnId,
  {
    label: string;
    f: (x: number) => number;
    df: (x: number) => number;
    exactIntegral: (a: number, b: number) => number;
  }
> = {
  quadratic: {
    label: 'f(x) = 0.25x² + 0.5',
    f: (x) => 0.25 * x * x + 0.5,
    df: (x) => 0.5 * x,
    exactIntegral: (a, b) => (b ** 3 / 12 + 0.5 * b) - (a ** 3 / 12 + 0.5 * a),
  },
  sine: {
    label: 'f(x) = 1.4 sin(x) + 1.8',
    f: (x) => 1.4 * Math.sin(x) + 1.8,
    df: (x) => 1.4 * Math.cos(x),
    exactIntegral: (a, b) => (-1.4 * Math.cos(b) + 1.8 * b) - (-1.4 * Math.cos(a) + 1.8 * a),
  },
  cubic: {
    label: 'f(x) = 0.08x³ - 0.6x + 2',
    f: (x) => 0.08 * x * x * x - 0.6 * x + 2,
    df: (x) => 0.24 * x * x - 0.6,
    exactIntegral: (a, b) =>
      (0.02 * b ** 4 - 0.3 * b ** 2 + 2 * b) - (0.02 * a ** 4 - 0.3 * a ** 2 + 2 * a),
  },
};

const W = 540;
const H = 280;
const X_MIN = -3.5;
const X_MAX = 3.5;
const Y_MIN = -0.5;
const Y_MAX = 4.2;

function toSvgX(x: number) {
  return ((x - X_MIN) / (X_MAX - X_MIN)) * W;
}
function toSvgY(y: number) {
  return H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H;
}

export function CalculusVisualizer() {
  const [fnId, setFnId] = useState<FnId>('quadratic');
  const [probeX, setProbeX] = useState(1.2);
  const [riemannN, setRiemannN] = useState(12);

  const fn = FUNCTIONS[fnId];
  const intA = -2;
  const intB = 2.5;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = X_MIN + (i / 140) * (X_MAX - X_MIN);
      const y = fn.f(x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [fn]);

  const riemannRects = useMemo(() => {
    const dx = (intB - intA) / riemannN;
    let sum = 0;
    const rects = [];
    for (let i = 0; i < riemannN; i++) {
      const xMid = intA + (i + 0.5) * dx;
      const h = fn.f(xMid);
      sum += h * dx;
      const x1 = toSvgX(intA + i * dx);
      const x2 = toSvgX(intA + (i + 1) * dx);
      const yTop = toSvgY(Math.max(0, h));
      const yZero = toSvgY(0);
      rects.push({
        x: x1,
        y: Math.min(yTop, yZero),
        width: Math.max(1, x2 - x1 - 1),
        height: Math.abs(yZero - yTop),
      });
    }
    return { rects, sum };
  }, [fn, intA, intB, riemannN]);

  const y0 = fn.f(probeX);
  const slope = fn.df(probeX);
  const exactArea = fn.exactIntegral(intA, intB);

  const tanX1 = probeX - 1.3;
  const tanY1 = y0 - slope * 1.3;
  const tanX2 = probeX + 1.3;
  const tanY2 = y0 + slope * 1.3;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(FUNCTIONS) as FnId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFnId(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                fnId === id
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {FUNCTIONS[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-label="Calculus function plot">
            {/* Axes */}
            <line
              x1="0"
              y1={toSvgY(0)}
              x2={W}
              y2={toSvgY(0)}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth="1"
            />
            <line
              x1={toSvgX(0)}
              y1="0"
              x2={toSvgX(0)}
              y2={H}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth="1"
            />

            {/* Riemann Rectangles */}
            {riemannRects.rects.map((r, i) => (
              <rect
                key={i}
                x={r.x}
                y={r.y}
                width={r.width}
                height={r.height}
                className="fill-blue-500/20 stroke-blue-500/50"
                strokeWidth="1"
              />
            ))}

            {/* Function Curve */}
            <path
              d={curvePath}
              fill="none"
              className="stroke-zinc-900 dark:stroke-zinc-100"
              strokeWidth="2.5"
            />

            {/* Tangent Line */}
            <line
              x1={toSvgX(tanX1)}
              y1={toSvgY(tanY1)}
              x2={toSvgX(tanX2)}
              y2={toSvgY(tanY2)}
              className="stroke-amber-500"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
            <circle
              cx={toSvgX(probeX)}
              cy={toSvgY(y0)}
              r="5.5"
              className="fill-amber-500 stroke-white dark:stroke-zinc-950"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Tangent Probe x₀</span>
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {probeX.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={-2.5}
              max={2.8}
              step={0.05}
              value={probeX}
              onChange={(e) => setProbeX(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Riemann Partitions (n)</span>
              <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                n = {riemannN}
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={64}
              step={2}
              value={riemannN}
              onChange={(e) => setRiemannN(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-2 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-zinc-500">f(x₀)</span>
              <span className="text-zinc-900 dark:text-zinc-100">{y0.toFixed(3)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">f&apos;(x₀) slope</span>
              <span className="text-amber-600 dark:text-amber-400">{slope.toFixed(3)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <span className="text-zinc-500">Riemann Σ</span>
              <span className="text-blue-600 dark:text-blue-400">
                {riemannRects.sum.toFixed(4)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Exact ∫[-2, 2.5]</span>
              <span className="text-zinc-900 dark:text-zinc-100">{exactArea.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
