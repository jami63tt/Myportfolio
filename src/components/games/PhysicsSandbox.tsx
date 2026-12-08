import { Crosshair, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { playSuccessChime } from '../../utils/soundFx';

const GRAVITIES = [
  { label: 'Earth (9.81 m/s²)', g: 9.81 },
  { label: 'Mars (3.71 m/s²)', g: 3.71 },
  { label: 'Moon (1.62 m/s²)', g: 1.62 },
];

export function PhysicsSandbox() {
  const [angle, setAngle] = useState(45);
  const [velocity, setVelocity] = useState(28);
  const [gravityIdx, setGravityIdx] = useState(0);
  const [targetX, setTargetX] = useState(72); // meters
  const [hits, setHits] = useState(0);
  const [status, setStatus] = useState('Dial angle and velocity to hit the target.');
  const [simPos, setSimPos] = useState<{ x: number; y: number } | null>(null);

  const rafRef = useRef<number | null>(null);
  const g = GRAVITIES[gravityIdx].g;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const rad = (angle * Math.PI) / 180;
  const vx = velocity * Math.cos(rad);
  const vy = velocity * Math.sin(rad);
  const flightTime = (2 * vy) / g;
  const predictedRange = vx * flightTime;
  const maxHeight = (vy * vy) / (2 * g);

  // SVG viewport maps 0..130m horizontally, 0..65m vertically
  const W = 560;
  const H = 260;
  const toX = (m: number) => 24 + (m / 130) * (W - 48);
  const toY = (m: number) => H - 24 - (m / 65) * (H - 48);

  const trajectoryPoints = (() => {
    const pts: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * flightTime;
      const x = vx * t;
      const y = vy * t - 0.5 * g * t * t;
      if (x <= 135 && y >= 0) {
        pts.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  })();

  const fireProjectile = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const durationMs = Math.min(2600, Math.max(700, flightTime * 420));

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const t = progress * flightTime;
      const x = vx * t;
      const y = Math.max(0, vy * t - 0.5 * g * t * t);
      setSimPos({ x, y });

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        const missDist = Math.abs(predictedRange - targetX);
        if (missDist <= 4.5) {
          setHits((h) => h + 1);
          setStatus(`Direct hit at ${predictedRange.toFixed(1)}m!`);
          playSuccessChime();
          setTargetX(Math.round(32 + Math.random() * 78));
        } else {
          setStatus(
            `Landed at ${predictedRange.toFixed(1)}m (${
              predictedRange < targetX ? 'short' : 'overshot'
            } by ${missDist.toFixed(1)}m).`
          );
        }
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {GRAVITIES.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setGravityIdx(idx);
                setSimPos(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                gravityIdx === idx
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
          <Crosshair className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Targets Hit: {hits}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-label="Ballistic physics range">
            {/* Ground */}
            <line
              x1="16"
              y1={H - 24}
              x2={W - 16}
              y2={H - 24}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth="2"
            />
            {/* Predicted dashed arc */}
            <polyline
              points={trajectoryPoints}
              fill="none"
              className="stroke-blue-500/45"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* Target Pad */}
            <rect
              x={toX(targetX) - 14}
              y={H - 28}
              width="28"
              height="6"
              rx="2"
              className="fill-rose-600"
            />
            <text
              x={toX(targetX)}
              y={H - 8}
              textAnchor="middle"
              className="fill-rose-600 dark:fill-rose-400 text-[10px] font-mono"
            >
              {targetX}m
            </text>
            {/* Launcher */}
            <circle cx={toX(0)} cy={toY(0)} r="6" className="fill-zinc-900 dark:fill-zinc-100" />
            {/* Projectile */}
            {simPos && (
              <circle
                cx={toX(simPos.x)}
                cy={toY(simPos.y)}
                r="6"
                className="fill-blue-600 dark:fill-blue-400"
              />
            )}
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Launch Angle</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {angle}°
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={80}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Initial Velocity</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {velocity} m/s
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={42}
              value={velocity}
              onChange={(e) => setVelocity(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3 text-xs font-mono tabular-nums space-y-1">
            <div className="flex justify-between">
              <span className="text-zinc-500">Apex Height</span>
              <span className="text-zinc-900 dark:text-zinc-100">{maxHeight.toFixed(1)} m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Flight Time</span>
              <span className="text-zinc-900 dark:text-zinc-100">{flightTime.toFixed(2)} s</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={fireProjectile}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Fire</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetX(Math.round(32 + Math.random() * 78));
                setSimPos(null);
              }}
              aria-label="New target"
              className="px-3 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-blue-500 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400">{status}</p>
        </div>
      </div>
    </div>
  );
}
