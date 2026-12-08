import { Radio, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createContinuousTone, playMorseTone } from '../../utils/soundFx';

const MORSE_TABLE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.',
  G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
  M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};

const REVERSE_MORSE = Object.fromEntries(
  Object.entries(MORSE_TABLE).map(([char, code]) => [code, char])
);

function encodeToMorse(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => (ch === ' ' ? '/' : MORSE_TABLE[ch] || ''))
    .filter(Boolean)
    .join(' ');
}

export function MorseTelegraph() {
  const [inputText, setInputText] = useState('HELLO WORLD');
  const [transmitting, setTransmitting] = useState(false);
  const [lampLit, setLampLit] = useState(false);

  // Interactive Keyer states
  const [keyBuffer, setKeyBuffer] = useState('');
  const [decodedText, setDecodedText] = useState('');
  const keyDownAt = useRef<number | null>(null);
  const stopToneRef = useRef<(() => void) | null>(null);
  const charTimeoutRef = useRef<number | null>(null);
  const transmitTimers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      transmitTimers.current.forEach((t) => window.clearTimeout(t));
      if (charTimeoutRef.current) window.clearTimeout(charTimeoutRef.current);
      stopToneRef.current?.();
    };
  }, []);

  const morseOutput = encodeToMorse(inputText);

  const handleTransmit = () => {
    if (transmitting || !morseOutput) return;
    setTransmitting(true);
    let offset = 0;
    const dot = 85;

    for (const sym of morseOutput) {
      if (sym === '.' || sym === '-') {
        const dur = sym === '.' ? dot : dot * 3;
        const tOn = window.setTimeout(() => {
          setLampLit(true);
          playMorseTone(dur);
        }, offset);
        const tOff = window.setTimeout(() => setLampLit(false), offset + dur);
        transmitTimers.current.push(tOn, tOff);
        offset += dur + dot;
      } else if (sym === ' ') {
        offset += dot * 2.5;
      } else if (sym === '/') {
        offset += dot * 5;
      }
    }

    const done = window.setTimeout(() => {
      setTransmitting(false);
      setLampLit(false);
    }, offset + 60);
    transmitTimers.current.push(done);
  };

  const commitCharacter = (buffer: string) => {
    if (!buffer) return;
    const ch = REVERSE_MORSE[buffer] || '?';
    setDecodedText((prev) => prev + ch);
    setKeyBuffer('');
  };

  const handleKeyPressStart = () => {
    if (keyDownAt.current !== null) return;
    if (charTimeoutRef.current) window.clearTimeout(charTimeoutRef.current);
    keyDownAt.current = performance.now();
    setLampLit(true);
    stopToneRef.current = createContinuousTone(660);
  };

  const handleKeyPressEnd = () => {
    if (keyDownAt.current === null) return;
    const duration = performance.now() - keyDownAt.current;
    keyDownAt.current = null;
    setLampLit(false);
    stopToneRef.current?.();
    stopToneRef.current = null;

    const symbol = duration < 210 ? '.' : '-';
    const nextBuf = keyBuffer + symbol;
    setKeyBuffer(nextBuf);

    charTimeoutRef.current = window.setTimeout(() => {
      commitCharacter(nextBuf);
    }, 650);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Encoder & Audio Transmitter */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Text to Morse Transmitter
            </h4>
            <div
              className={`w-4 h-4 rounded-full border transition-all duration-75 ${
                lampLit
                  ? 'bg-amber-400 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.9)]'
                  : 'bg-zinc-300 dark:bg-zinc-800 border-zinc-400 dark:border-zinc-700'
              }`}
              title="Telegraph lamp"
            />
          </div>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type message..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600"
          />

          <div className="min-h-[64px] p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-base tracking-widest text-blue-600 dark:text-blue-400 break-words">
            {morseOutput || '—'}
          </div>

          <button
            type="button"
            onClick={handleTransmit}
            disabled={transmitting || !morseOutput}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white disabled:opacity-50 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            <span>{transmitting ? 'Transmitting...' : 'Transmit 660Hz Audio'}</span>
          </button>
        </div>

        {/* Interactive Tap Keyer & Live Decoder */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Live Telegraph Keyer
            </h4>
            <button
              type="button"
              onClick={() => {
                setKeyBuffer('');
                setDecodedText('');
              }}
              className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          <button
            type="button"
            onPointerDown={handleKeyPressStart}
            onPointerUp={handleKeyPressEnd}
            onPointerLeave={handleKeyPressEnd}
            className="w-full py-7 rounded-xl border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 active:scale-[0.98] active:border-blue-600 flex flex-col items-center justify-center gap-1.5 select-none transition-transform"
          >
            <Radio className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Press &amp; Hold Telegraph Key
            </span>
            <span className="text-xs text-zinc-500">
              Short tap (&lt;210ms) = Dot · Long hold = Dash
            </span>
          </button>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              <p className="text-zinc-500 mb-1">Current Signal</p>
              <p className="font-mono text-base text-blue-600 dark:text-blue-400 min-h-6">
                {keyBuffer || '·'}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              <p className="text-zinc-500 mb-1">Decoded Output</p>
              <p className="font-mono text-base text-zinc-900 dark:text-zinc-100 min-h-6">
                {decodedText || '—'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
