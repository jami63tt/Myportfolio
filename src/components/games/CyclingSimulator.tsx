import { useState } from 'react';

const GEARS = [
  { label: '52 / 11 (Sprint)', ratio: 52 / 11 },
  { label: '52 / 15 (Flat)', ratio: 52 / 15 },
  { label: '36 / 21 (Tempo)', ratio: 36 / 21 },
  { label: '34 / 30 (Climb)', ratio: 34 / 30 },
];

export function CyclingSimulator() {
  const [cadence, setCadence] = useState(88); // RPM
  const [gearIdx, setGearIdx] = useState(1);
  const [gradient, setGradient] = useState(2); // %
  const [headwind, setHeadwind] = useState(5); // km/h

  const gear = GEARS[gearIdx];
  // 700x28c wheel circumference ~ 2.136m
  const speedMs = (cadence / 60) * gear.ratio * 2.136;
  const speedKmh = speedMs * 3.6;
  const windMs = headwind / 3.6;

  // Physics model: Rider + Bike = 78kg, CdA = 0.32, Crr = 0.004
  const mass = 78;
  const g = 9.81;
  const slopeRad = Math.atan(gradient / 100);
  const fGravity = mass * g * Math.sin(slopeRad);
  const fRolling = mass * g * Math.cos(slopeRad) * 0.004;
  const relAir = Math.max(0, speedMs + windMs);
  const fAero = 0.5 * 1.225 * 0.32 * relAir * relAir;

  const powerWatts = Math.max(0, Math.round((fGravity + fRolling + fAero) * speedMs));
  const wPerKg = (powerWatts / 70).toFixed(2);
  const wheelSpinDuration = Math.max(0.18, 2.2 / Math.max(speedKmh / 15, 0.4));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Live Animated Wheel & Gradient SVG */}
        <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-6 flex flex-col items-center justify-center space-y-4">
          <svg viewBox="0 0 220 150" className="w-full max-w-[240px] h-auto" aria-hidden="true">
            {/* Road Slope Line */}
            <line
              x1="15"
              y1={125 + gradient * 1.2}
              x2="205"
              y2={125 - gradient * 1.2}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Rotating Wheel */}
            <g
              style={{
                transformOrigin: '110px 76px',
                animation: `spin ${wheelSpinDuration}s linear infinite`,
              }}
            >
              <circle
                cx="110"
                cy="76"
                r="42"
                fill="none"
                className="stroke-zinc-900 dark:stroke-zinc-100"
                strokeWidth="4"
              />
              <circle
                cx="110"
                cy="76"
                r="36"
                fill="none"
                className="stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="1.5"
              />
              {[0, 45, 90, 135].map((deg) => (
                <line
                  key={deg}
                  x1="110"
                  y1="38"
                  x2="110"
                  y2="114"
                  transform={`rotate(${deg} 110 76)`}
                  className="stroke-zinc-400 dark:stroke-zinc-600"
                  strokeWidth="1.2"
                />
              ))}
            </g>
            <circle cx="110" cy="76" r="5" className="fill-blue-600 dark:fill-blue-400" />
          </svg>

          <div className="grid grid-cols-3 gap-4 w-full text-center pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-lg font-display font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {speedKmh.toFixed(1)}
              </p>
              <p className="text-[11px] text-zinc-500">km/h</p>
            </div>
            <div>
              <p className="text-lg font-display font-bold tabular-nums text-blue-600 dark:text-blue-400">
                {powerWatts} W
              </p>
              <p className="text-[11px] text-zinc-500">Output</p>
            </div>
            <div>
              <p className="text-lg font-display font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {wPerKg}
              </p>
              <p className="text-[11px] text-zinc-500">W/kg</p>
            </div>
          </div>
        </div>

        {/* Sliders & Gear Ratio Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Gear Ratio</span>
              <span className="font-mono text-zinc-900 dark:text-zinc-100">
                {gear.label}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GEARS.map((gItem, idx) => (
                <button
                  key={gItem.label}
                  type="button"
                  onClick={() => setGearIdx(idx)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    gearIdx === idx
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {gItem.label.split(' ')[0]} {gItem.label.split(' ')[1]} {gItem.label.split(' ')[2]}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Pedal Cadence</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {cadence} RPM
              </span>
            </div>
            <input
              type="range"
              min={55}
              max={115}
              value={cadence}
              onChange={(e) => setCadence(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Road Slope Gradient</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {gradient > 0 ? `+${gradient}%` : `${gradient}%`}
              </span>
            </div>
            <input
              type="range"
              min={-6}
              max={14}
              value={gradient}
              onChange={(e) => setGradient(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">Headwind / Tailwind</span>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {headwind} km/h
              </span>
            </div>
            <input
              type="range"
              min={-15}
              max={25}
              value={headwind}
              onChange={(e) => setHeadwind(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
