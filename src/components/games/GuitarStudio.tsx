import { Music, Play } from 'lucide-react';
import { useState } from 'react';
import { playGuitarString } from '../../utils/soundFx';

// Standard tuning open frequencies (6th string low E2 to 1st string high E4)
const STRINGS = [
  { name: 'e4', openFreq: 329.63, gauge: 1.2 },
  { name: 'B3', openFreq: 246.94, gauge: 1.5 },
  { name: 'G3', openFreq: 196.0, gauge: 1.9 },
  { name: 'D3', openFreq: 146.83, gauge: 2.3 },
  { name: 'A2', openFreq: 110.0, gauge: 2.7 },
  { name: 'E2', openFreq: 82.41, gauge: 3.2 },
];

const CHORDS: Record<string, { label: string; frets: (number | null)[] }> = {
  Em7: { label: 'Em7', frets: [0, 3, 0, 2, 2, 0] },
  Cmaj7: { label: 'Cmaj7', frets: [0, 0, 0, 2, 3, null] },
  G: { label: 'G Major', frets: [3, 0, 0, 0, 2, 3] },
  Dadd9: { label: 'Dadd9', frets: [0, 3, 2, 0, null, null] },
  Am9: { label: 'Am9', frets: [0, 0, 4, 2, 0, null] },
  Fmaj7: { label: 'Fmaj7', frets: [0, 1, 2, 3, null, null] },
};

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const OPEN_MIDI = [64, 59, 55, 50, 45, 40]; // high E4 to low E2

function getNoteLabel(stringIdx: number, fret: number) {
  const midi = OPEN_MIDI[stringIdx] + fret;
  return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

export function GuitarStudio() {
  const [selectedChord, setSelectedChord] = useState<string>('Em7');
  const [activeNote, setActiveNote] = useState<string>('Ready');
  const [vibratingString, setVibratingString] = useState<number | null>(null);

  const pluckFret = (stringIdx: number, fret: number) => {
    const freq = STRINGS[stringIdx].openFreq * Math.pow(2, fret / 12);
    playGuitarString(freq, 1.5);
    setActiveNote(`${getNoteLabel(stringIdx, fret)} (${Math.round(freq)} Hz)`);
    setVibratingString(stringIdx);
    window.setTimeout(() => setVibratingString(null), 260);
  };

  const strumChord = (chordKey: string, arpeggiate = false) => {
    setSelectedChord(chordKey);
    const frets = CHORDS[chordKey].frets;
    // Strum from lowest string (index 5) up to highest string (index 0)
    const order = [5, 4, 3, 2, 1, 0];
    let delay = 0;
    order.forEach((sIdx) => {
      const f = frets[sIdx];
      if (f === null) return;
      window.setTimeout(() => {
        const freq = STRINGS[sIdx].openFreq * Math.pow(2, f / 12);
        playGuitarString(freq, 1.8);
      }, delay);
      delay += arpeggiate ? 140 : 42;
    });
    setActiveNote(`Strumming ${CHORDS[chordKey].label}`);
  };

  const currentFrets = CHORDS[selectedChord].frets;

  return (
    <div className="space-y-6">
      {/* Chord Selector & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.keys(CHORDS).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => strumChord(key, false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedChord === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => strumChord(selectedChord, false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Strum Chord</span>
          </button>
          <button
            type="button"
            onClick={() => strumChord(selectedChord, true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-500 transition-colors"
          >
            <Music className="w-3.5 h-3.5" />
            <span>Arpeggiate</span>
          </button>
        </div>
      </div>

      {/* Interactive 12-Fret Acoustic Neck */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-[#3B2618] p-4 shadow-inner">
          {/* Fret Numbers */}
          <div className="grid grid-cols-13 gap-0 mb-2 text-center text-[10px] font-mono text-amber-100/70">
            <div>Open</div>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((f) => (
              <div key={f}>{f}</div>
            ))}
          </div>

          <div className="space-y-2.5 relative">
            {STRINGS.map((str, sIdx) => {
              const chordFret = currentFrets[sIdx];
              return (
                <div key={str.name} className="grid grid-cols-13 items-center relative">
                  {/* String line */}
                  <div
                    className={`absolute left-8 right-0 top-1/2 -translate-y-1/2 bg-gradient-to-r from-amber-200/80 to-zinc-300/80 pointer-events-none transition-transform ${
                      vibratingString === sIdx ? 'scale-y-150' : ''
                    }`}
                    style={{ height: `${str.gauge}px` }}
                  />

                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((fret) => {
                    const isChordDot = chordFret === fret;
                    const isMuted = fret === 0 && chordFret === null;
                    return (
                      <button
                        key={fret}
                        type="button"
                        onClick={() => pluckFret(sIdx, fret)}
                        aria-label={`String ${str.name} Fret ${fret}`}
                        className={`relative h-8 flex items-center justify-center border-r ${
                          fret === 0
                            ? 'border-r-4 border-amber-100 bg-zinc-900/40 rounded-l'
                            : 'border-amber-200/25 hover:bg-white/10'
                        } transition-colors`}
                      >
                        {isChordDot && (
                          <span className="z-10 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-mono flex items-center justify-center shadow">
                            {fret === 0 ? 'O' : fret}
                          </span>
                        )}
                        {isMuted && (
                          <span className="z-10 text-xs font-mono text-rose-300">×</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>Click any fret on the neck to synthesize an acoustic note.</span>
        <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">{activeNote}</span>
      </div>
    </div>
  );
}
