import { Chess, Move, PieceSymbol, Square } from 'chess.js';
import { Bot, FlipVertical2, RotateCcw, Undo2, Users, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playChessMoveSound } from '../../utils/soundFx';

type OpponentMode = 'bot' | 'friend';
type BotDifficulty = 1 | 2 | 3;

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

const PIECE_UNICODE: Record<string, string> = {
  wp: '♙',
  wn: '♘',
  wb: '♗',
  wr: '♖',
  wq: '♕',
  wk: '♔',
  bp: '♟',
  bn: '♞',
  bb: '♝',
  br: '♜',
  bq: '♛',
  bk: '♚',
};

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Simplified positional bonuses for white (mirrored for black)
const CENTER_BONUS = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [4, 8, 16, 20, 20, 16, 8, 4],
  [2, 6, 18, 28, 28, 18, 6, 2],
  [2, 6, 18, 28, 28, 18, 6, 2],
  [4, 10, 14, 18, 18, 14, 10, 4],
  [5, 10, 10, -5, -5, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition()) {
    return 0;
  }

  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const base = PIECE_VALUES[piece.type];
      const pos = piece.type === 'k' ? 0 : CENTER_BONUS[r][c];
      const val = base + pos;
      score += piece.color === 'w' ? val : -val;
    }
  }
  return score;
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizingWhite: boolean
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = chess.moves({ verbose: true });
  // Order captures first for better alpha-beta pruning
  moves.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));

  if (maximizingWhite) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      if (ev > maxEval) maxEval = ev;
      if (ev > alpha) alpha = ev;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      if (ev < minEval) minEval = ev;
      if (ev < beta) beta = ev;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function pickBestMove(fen: string, difficulty: BotDifficulty): Move | null {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  if (difficulty === 1 && Math.random() < 0.38) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = difficulty === 1 ? 1 : difficulty === 2 ? 2 : 3;
  const botPlaysWhite = chess.turn() === 'w';
  let bestMove = moves[0];
  let bestScore = botPlaysWhite ? -Infinity : Infinity;

  // Shuffle moves slightly so equal moves vary
  const shuffled = [...moves].sort(() => Math.random() - 0.5);
  shuffled.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));

  for (const move of shuffled) {
    chess.move(move);
    const score = minimax(chess, depth - 1, -Infinity, Infinity, !botPlaysWhite);
    chess.undo();

    if (botPlaysWhite ? score > bestScore : score < bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove;
}

export function ChessGame() {
  const [fen, setFen] = useState<string>(() => new Chess().fen());
  const [mode, setMode] = useState<OpponentMode>('bot');
  const [difficulty, setDifficulty] = useState<BotDifficulty>(2);
  const [humanSide, setHumanSide] = useState<'w' | 'b'>('w');
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [fenHistory, setFenHistory] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [autoFlipFriend, setAutoFlipFriend] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [botThinking, setBotThinking] = useState(false);

  const botTimerRef = useRef<number | null>(null);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const turn = chess.turn();
  const isGameOver = chess.isGameOver();
  const inCheck = chess.inCheck();

  const legalMovesFromSelected = useMemo(() => {
    if (!selectedSquare) return [];
    return chess.moves({ square: selectedSquare, verbose: true });
  }, [chess, selectedSquare]);

  const legalTargetsMap = useMemo(() => {
    const map = new Map<Square, Move>();
    legalMovesFromSelected.forEach((m) => map.set(m.to, m));
    return map;
  }, [legalMovesFromSelected]);

  // Compute captured pieces
  const capturedSummary = useMemo(() => {
    const startCounts: Record<string, number> = {
      wp: 8, wn: 2, wb: 2, wr: 2, wq: 1,
      bp: 8, bn: 2, bb: 2, br: 2, bq: 1,
    };
    const currentCounts: Record<string, number> = {};
    chess.board().forEach((row) =>
      row.forEach((p) => {
        if (p && p.type !== 'k') {
          const key = `${p.color}${p.type}`;
          currentCounts[key] = (currentCounts[key] || 0) + 1;
        }
      })
    );

    const capturedByWhite: string[] = [];
    const capturedByBlack: string[] = [];
    let materialDelta = 0;

    (['q', 'r', 'b', 'n', 'p'] as const).forEach((type) => {
      const bKey = `b${type}`;
      const wKey = `w${type}`;
      const missingB = startCounts[bKey] - (currentCounts[bKey] || 0);
      const missingW = startCounts[wKey] - (currentCounts[wKey] || 0);
      for (let i = 0; i < missingB; i++) {
        capturedByWhite.push(PIECE_UNICODE[bKey]);
        materialDelta += PIECE_VALUES[type];
      }
      for (let i = 0; i < missingW; i++) {
        capturedByBlack.push(PIECE_UNICODE[wKey]);
        materialDelta -= PIECE_VALUES[type];
      }
    });

    return {
      capturedByWhite,
      capturedByBlack,
      deltaPawns: Math.round(materialDelta / 100),
    };
  }, [chess]);

  const executeMove = useCallback(
    (from: Square, to: Square, promotion?: PieceSymbol) => {
      const next = new Chess(fen);
      const result = next.move({ from, to, promotion: promotion || 'q' });
      if (!result) return false;

      setFenHistory((prev) => [...prev, fen]);
      setMoveHistory((prev) => [...prev, result.san]);
      setFen(next.fen());
      setLastMove({ from, to });
      setSelectedSquare(null);
      setPendingPromotion(null);

      if (soundEnabled) {
        if (next.isCheckmate()) playChessMoveSound('win');
        else if (next.inCheck()) playChessMoveSound('check');
        else if (result.captured) playChessMoveSound('capture');
        else playChessMoveSound('move');
      }

      if (mode === 'friend' && autoFlipFriend && !next.isGameOver()) {
        setFlipped(next.turn() === 'b');
      }
      return true;
    },
    [autoFlipFriend, fen, mode, soundEnabled]
  );

  // Trigger Bot Turn automatically when in 'bot' mode
  useEffect(() => {
    if (mode !== 'bot' || isGameOver || turn === humanSide) {
      setBotThinking(false);
      return;
    }

    setBotThinking(true);
    botTimerRef.current = window.setTimeout(() => {
      const best = pickBestMove(fen, difficulty);
      setBotThinking(false);
      if (best) {
        executeMove(best.from, best.to, best.promotion as PieceSymbol | undefined);
      }
    }, 520);

    return () => {
      if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
    };
  }, [difficulty, executeMove, fen, humanSide, isGameOver, mode, turn]);

  const handleSquareClick = (sq: Square) => {
    if (isGameOver || botThinking) return;
    if (mode === 'bot' && turn !== humanSide) return;

    const targetMove = legalTargetsMap.get(sq);
    if (selectedSquare && targetMove) {
      if (targetMove.promotion) {
        setPendingPromotion({ from: selectedSquare, to: sq });
        return;
      }
      executeMove(selectedSquare, sq);
      return;
    }

    const piece = chess.get(sq);
    if (piece && piece.color === turn) {
      setSelectedSquare(sq === selectedSquare ? null : sq);
    } else {
      setSelectedSquare(null);
    }
  };

  const resetMatch = (nextHumanSide = humanSide) => {
    if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
    setBotThinking(false);
    setFen(new Chess().fen());
    setSelectedSquare(null);
    setLastMove(null);
    setPendingPromotion(null);
    setMoveHistory([]);
    setFenHistory([]);
    setFlipped(mode === 'bot' ? nextHumanSide === 'b' : false);
  };

  const handleUndo = () => {
    if (botThinking || fenHistory.length === 0) return;
    const stepsBack = mode === 'bot' && turn === humanSide && fenHistory.length >= 2 ? 2 : 1;
    const targetIdx = Math.max(0, fenHistory.length - stepsBack);
    setFen(fenHistory[targetIdx]);
    setFenHistory((prev) => prev.slice(0, targetIdx));
    setMoveHistory((prev) => prev.slice(0, targetIdx));
    setSelectedSquare(null);
    setLastMove(null);
    setPendingPromotion(null);
  };

  const switchMode = (nextMode: OpponentMode) => {
    setMode(nextMode);
    if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
    setBotThinking(false);
    setFen(new Chess().fen());
    setSelectedSquare(null);
    setLastMove(null);
    setPendingPromotion(null);
    setMoveHistory([]);
    setFenHistory([]);
    setFlipped(nextMode === 'bot' ? humanSide === 'b' : false);
  };

  const statusText = useMemo(() => {
    if (chess.isCheckmate()) {
      const winner = turn === 'w' ? 'Black' : 'White';
      return `Checkmate · ${winner} wins`;
    }
    if (chess.isStalemate()) return 'Draw · Stalemate';
    if (chess.isThreefoldRepetition()) return 'Draw · Repetition';
    if (chess.isInsufficientMaterial()) return 'Draw · Insufficient Material';
    if (chess.isDraw()) return 'Draw';
    if (botThinking) return 'Bot is calculating move...';
    const sideLabel = turn === 'w' ? 'White' : 'Black';
    return inCheck ? `${sideLabel} to move · Check` : `${sideLabel} to move`;
  }, [botThinking, chess, inCheck, turn]);

  const displayedRanks = flipped ? [...RANKS].reverse() : RANKS;
  const displayedFiles = flipped ? [...FILES].reverse() : FILES;

  // Group move history into pairs
  const movePairs = useMemo(() => {
    const pairs: Array<{ num: number; white: string; black?: string }> = [];
    for (let i = 0; i < moveHistory.length; i += 2) {
      pairs.push({
        num: i / 2 + 1,
        white: moveHistory[i],
        black: moveHistory[i + 1],
      });
    }
    return pairs;
  }, [moveHistory]);

  return (
    <div className="space-y-5">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => switchMode('bot')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'bot'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Play vs. Bot</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('friend')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'friend'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Play vs. Friend</span>
            </button>
          </div>

          {mode === 'bot' && (
            <>
              <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                {([1, 2, 3] as BotDifficulty[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      difficulty === lvl
                        ? 'bg-blue-600 text-white'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {lvl === 1 ? 'Casual' : lvl === 2 ? 'Tactical' : 'Master'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextSide = humanSide === 'w' ? 'b' : 'w';
                  setHumanSide(nextSide);
                  resetMatch(nextSide);
                }}
                className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-500 transition-colors whitespace-nowrap"
              >
                Playing as {humanSide === 'w' ? 'White' : 'Black'}
              </button>
            </>
          )}

          {mode === 'friend' && (
            <button
              type="button"
              onClick={() => setAutoFlipFriend((prev) => !prev)}
              className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                autoFlipFriend
                  ? 'border-blue-600 bg-blue-600/10 text-blue-600 dark:text-blue-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Auto-Flip Board: {autoFlipFriend ? 'On' : 'Off'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label="Flip board"
            title="Flip board"
            className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <FlipVertical2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={fenHistory.length === 0 || botThinking}
            aria-label="Undo move"
            title="Undo move"
            className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => resetMatch()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Game</span>
          </button>
        </div>
      </div>

      {/* Board + Algebraic Telemetry Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Status Banner */}
          <div className="w-full max-w-[460px] flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block w-3 h-3 rounded-sm border ${
                  turn === 'w'
                    ? 'bg-white border-zinc-400'
                    : 'bg-zinc-900 border-zinc-600'
                }`}
              />
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {statusText}
              </span>
            </div>
            {capturedSummary.deltaPawns !== 0 && (
              <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                {capturedSummary.deltaPawns > 0
                  ? `White +${capturedSummary.deltaPawns}`
                  : `Black +${Math.abs(capturedSummary.deltaPawns)}`}
              </span>
            )}
          </div>

          {/* 8x8 Board */}
          <div
            data-cursor="chess"
            className="relative w-full max-w-[460px] aspect-square rounded-xl overflow-hidden border-2 border-zinc-800 dark:border-zinc-700 shadow-lg select-none"
          >
            <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
              {displayedRanks.map((rank) =>
                displayedFiles.map((file) => {
                  const sq = `${file}${rank}` as Square;
                  const fileIdx = FILES.indexOf(file);
                  const rankIdx = RANKS.indexOf(rank);
                  const isLightSquare = (fileIdx + rankIdx) % 2 === 0;
                  const piece = chess.get(sq);
                  const isSelected = selectedSquare === sq;
                  const legalMove = legalTargetsMap.get(sq);
                  const isLastMove = lastMove?.from === sq || lastMove?.to === sq;
                  const isCheckedKing = inCheck && piece?.type === 'k' && piece.color === turn;

                  let squareBg = isLightSquare
                    ? 'bg-[#EAE4D7] dark:bg-[#D6CFC2]'
                    : 'bg-[#6F826A] dark:bg-[#4F614B]';

                  if (isLastMove) {
                    squareBg = isLightSquare ? 'bg-[#E9DC8B]' : 'bg-[#B8B659]';
                  }
                  if (isSelected) {
                    squareBg = 'bg-blue-400/80';
                  }
                  if (isCheckedKing) {
                    squareBg = 'bg-rose-500/85';
                  }

                  return (
                    <button
                      key={sq}
                      type="button"
                      onClick={() => handleSquareClick(sq)}
                      aria-label={`Square ${sq}${piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}` : ''}`}
                      className={`relative flex items-center justify-center transition-colors duration-100 ${squareBg}`}
                    >
                      {/* Rank / File coordinates on edge squares */}
                      {file === displayedFiles[0] && (
                        <span
                          className={`absolute top-0.5 left-1 text-[9px] font-mono leading-none ${
                            isLightSquare ? 'text-zinc-600' : 'text-zinc-200/80'
                          }`}
                        >
                          {rank}
                        </span>
                      )}
                      {rank === displayedRanks[7] && (
                        <span
                          className={`absolute bottom-0.5 right-1 text-[9px] font-mono leading-none ${
                            isLightSquare ? 'text-zinc-600' : 'text-zinc-200/80'
                          }`}
                        >
                          {file}
                        </span>
                      )}

                      {/* Legal move indicator */}
                      {legalMove && !piece && (
                        <span className="w-3 h-3 rounded-full bg-zinc-900/25 pointer-events-none" />
                      )}
                      {legalMove && piece && (
                        <span className="absolute inset-1 rounded-full border-[3px] border-zinc-900/35 pointer-events-none" />
                      )}

                      {/* Piece Glyph */}
                      {piece && (
                        <span
                          className={`text-3xl sm:text-4xl leading-none drop-shadow-sm transition-transform duration-100 ${
                            isSelected ? 'scale-110' : ''
                          } ${
                            piece.color === 'w'
                              ? 'text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.75)]'
                              : 'text-zinc-950'
                          }`}
                        >
                          {PIECE_UNICODE[`${piece.color}${piece.type}`]}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Pawn Promotion Selector Overlay */}
            {pendingPromotion && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 space-y-3 text-center">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Promote Pawn To
                  </p>
                  <div className="flex items-center gap-2">
                    {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => executeMove(pendingPromotion.from, pendingPromotion.to, p)}
                        className="w-12 h-12 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-blue-600 text-3xl flex items-center justify-center bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                      >
                        {PIECE_UNICODE[`${turn}${p}`]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Captured Pieces & Move Log */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Captured by White</span>
              <span className="text-base tracking-wide text-zinc-900 dark:text-zinc-200 min-h-6">
                {capturedSummary.capturedByWhite.join(' ') || '—'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs border-t border-zinc-200 dark:border-zinc-800 pt-2">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Captured by Black</span>
              <span className="text-base tracking-wide text-zinc-700 dark:text-zinc-300 min-h-6">
                {capturedSummary.capturedByBlack.join(' ') || '—'}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Algebraic Move Log
              </h4>
              <span className="text-xs font-mono tabular-nums text-zinc-500">
                {moveHistory.length} plies
              </span>
            </div>
            <div className="h-56 overflow-y-auto pr-1 space-y-1 text-xs font-mono tabular-nums">
              {movePairs.length === 0 ? (
                <p className="text-zinc-400 dark:text-zinc-500 py-8 text-center">
                  Select a piece on the board to begin.
                </p>
              ) : (
                movePairs.map((pair) => (
                  <div
                    key={pair.num}
                    className="grid grid-cols-12 px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/80"
                  >
                    <span className="col-span-2 text-zinc-400">{pair.num}.</span>
                    <span className="col-span-5 text-zinc-900 dark:text-zinc-100 font-medium">
                      {pair.white}
                    </span>
                    <span className="col-span-5 text-zinc-600 dark:text-zinc-400">
                      {pair.black || ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {isGameOver && (
            <button
              type="button"
              onClick={() => resetMatch()}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
            >
              Play Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
