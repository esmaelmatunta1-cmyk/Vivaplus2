import type { GameCode, ScoreEntry } from '../types';

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function sortAndLimitScores(scores: ScoreEntry[], limit: number = 30): ScoreEntry[] {
  return [...scores]
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return a.durationSeconds - b.durationSeconds;
    })
    .slice(0, limit);
}

export function getBestScoreForGame(scores: ScoreEntry[], gameCode: GameCode): number {
  return scores.reduce((best, entry) => {
    if (entry.gameCode !== gameCode) return best;
    return entry.points > best ? entry.points : best;
  }, 0);
}

// --- Memory ---
export const MEMORY_SYMBOLS = [
  'foguete', 'raio', 'estrela', 'diamante', 'musica', 'trofeu', 'planeta', 'escudo',
] as const;
export type MemorySymbol = (typeof MEMORY_SYMBOLS)[number];
export interface MemoryCard { id: number; symbol: MemorySymbol; flipped: boolean; matched: boolean; }

export function createMemoryDeck(rng: () => number = Math.random): MemoryCard[] {
  const doubled: MemorySymbol[] = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((symbol, index) => ({ id: index, symbol, flipped: false, matched: false }));
}

export function calculateMemoryMatchPoints(streak: number): number {
  return 25 + Math.max(0, streak) * 10;
}

// --- Sliding Puzzle 3x3 ---
export const SOLVED_PUZZLE = [1, 2, 3, 4, 5, 6, 7, 8, 0];

export function countInversions(tiles: number[]): number {
  const nums = tiles.filter((n) => n !== 0);
  let inversions = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] > nums[j]) inversions++;
    }
  }
  return inversions;
}

export function isPuzzleSolvable(tiles: number[]): boolean {
  return tiles.length === 9 && countInversions(tiles) % 2 === 0;
}

export function isPuzzleSolved(tiles: number[]): boolean {
  return tiles.length === 9 && SOLVED_PUZZLE.every((v, i) => tiles[i] === v);
}

export function canSlideTile(tiles: number[], tileIndex: number): boolean {
  if (tileIndex < 0 || tileIndex >= 9) return false;
  const emptyIndex = tiles.indexOf(0);
  if (emptyIndex === -1 || emptyIndex === tileIndex) return false;
  return (
    Math.abs(Math.floor(tileIndex / 3) - Math.floor(emptyIndex / 3)) +
      Math.abs((tileIndex % 3) - (emptyIndex % 3)) === 1
  );
}

export function slideTile(tiles: number[], tileIndex: number): number[] | null {
  if (!canSlideTile(tiles, tileIndex)) return null;
  const next = [...tiles];
  const emptyIndex = next.indexOf(0);
  [next[emptyIndex], next[tileIndex]] = [next[tileIndex], next[emptyIndex]];
  return next;
}

export function createShuffledPuzzle(steps: number = 30, rng: () => number = Math.random): number[] {
  let tiles = [...SOLVED_PUZZLE];
  let lastEmpty = -1;
  for (let i = 0; i < steps; i++) {
    const emptyIdx = tiles.indexOf(0);
    const candidates: number[] = [];
    for (let idx = 0; idx < 9; idx++) {
      if (idx !== lastEmpty && canSlideTile(tiles, idx)) candidates.push(idx);
    }
    const chosen = candidates[Math.floor(rng() * candidates.length)];
    lastEmpty = emptyIdx;
    tiles = slideTile(tiles, chosen) ?? tiles;
  }
  return isPuzzleSolved(tiles) ? (slideTile(tiles, 7) ?? [1, 2, 3, 4, 5, 6, 7, 0, 8]) : tiles;
}

export function calculatePuzzleWinBonus(moves: number): number {
  return Math.max(50, 260 - moves * 4);
}

// --- AABB collision ---
export interface RectBox { x: number; y: number; w: number; h: number; }

export function boxesOverlap(a: RectBox, b: RectBox, inset: number = 0): boolean {
  return (
    a.x + inset < b.x + b.w - inset &&
    a.x + a.w - inset > b.x + inset &&
    a.y + inset < b.y + b.h - inset &&
    a.y + a.h - inset > b.y + inset
  );
}

// --- Quick Math ---
export interface MathQuestion { prompt: string; answer: number; options: number[]; }

export function createMathQuestion(level: number, rng: () => number = Math.random): MathQuestion {
  const tier = Math.max(1, Math.min(5, Math.floor(level / 4) + 1));
  const roll = rng();
  let a = 0; let b = 0; let symbol = '+'; let answer = 0;
  if (roll < 0.35) {
    a = Math.floor(rng() * (10 * tier)) + 3;
    b = Math.floor(rng() * (10 * tier)) + 2;
    answer = a + b;
  } else if (roll < 0.7) {
    a = Math.floor(rng() * (12 * tier)) + 8;
    b = Math.floor(rng() * Math.min(a, 10 * tier)) + 1;
    symbol = '−';
    answer = a - b;
  } else {
    a = Math.floor(rng() * (5 + tier * 2)) + 2;
    b = Math.floor(rng() * (5 + tier * 2)) + 2;
    symbol = '×';
    answer = a * b;
  }
  const optionSet = new Set<number>([answer]);
  let guard = 0;
  while (optionSet.size < 4 && guard < 40) {
    guard++;
    const delta = Math.max(2, Math.round(Math.abs(answer) * 0.25));
    const candidate = answer + (Math.floor(rng() * delta * 2) - delta || guard);
    if (candidate >= 0) optionSet.add(candidate);
  }
  while (optionSet.size < 4) optionSet.add(answer + optionSet.size);
  const options = Array.from(optionSet);
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { prompt: `${a} ${symbol} ${b}`, answer, options };
}

// --- Guess the Number ---
export function evaluateNumberGuess(guess: number, secret: number): 'low' | 'high' | 'exact' {
  if (guess < secret) return 'low';
  if (guess > secret) return 'high';
  return 'exact';
}

export function calculateGuessScore(attempts: number): number {
  return Math.max(20, 220 - (Math.max(1, attempts) - 1) * 20);
}

// --- Word Scramble ---
export function scrambleWord(word: string, rng: () => number = Math.random): string {
  const letters = word.split('');
  if (letters.length <= 1) return word;
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    if (letters.join('') !== word) return letters.join('');
  }
  return letters.reverse().join('');
}

// --- Blackjack / 21 ---
export interface PlayingCard { suit: '♠' | '♥' | '♦' | '♣'; rank: string; value: number; }

export function createCardDeck(rng: () => number = Math.random): PlayingCard[] {
  const suits: PlayingCard['suit'][] = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck: PlayingCard[] = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      const value = rank === 'A' ? 11 : ['J', 'Q', 'K'].includes(rank) ? 10 : Number(rank);
      deck.push({ suit, rank, value });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function calculateHandValue(hand: PlayingCard[]): number {
  let total = hand.reduce((sum, c) => sum + c.value, 0);
  let aces = hand.filter((c) => c.rank === 'A').length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

// --- Connected color block cluster (flood fill) ---
export function findColorCluster(grid: number[][], startR: number, startC: number): Array<[number, number]> {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const color = grid[startR]?.[startC];
  if (color === undefined || color < 0) return [];
  const visited = new Set<string>();
  const stack: Array<[number, number]> = [[startR, startC]];
  const cluster: Array<[number, number]> = [];
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== color) continue;
    visited.add(key);
    cluster.push([r, c]);
    stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
  }
  return cluster;
}

// --- Mini Chess 6x6 (Los Alamos variant) ---
export type ChessPiece =
  | 'wK' | 'wQ' | 'wR' | 'wN' | 'wP'
  | 'bK' | 'bQ' | 'bR' | 'bN' | 'bP'
  | null;

export function createInitialMiniChess(): ChessPiece[][] {
  return [
    ['bR', 'bN', 'bQ', 'bK', 'bN', 'bR'],
    ['bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
    [null, null, null, null, null, null],
    [null, null, null, null, null, null],
    ['wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
    ['wR', 'wN', 'wQ', 'wK', 'wN', 'wR'],
  ];
}

export function getMiniChessMoves(board: ChessPiece[][], r: number, c: number): Array<[number, number]> {
  const piece = board[r]?.[c];
  if (!piece) return [];
  const color = piece[0];
  const type = piece[1];
  const moves: Array<[number, number]> = [];
  const inBounds = (nr: number, nc: number) => nr >= 0 && nr < 6 && nc >= 0 && nc < 6;
  const isEnemy = (nr: number, nc: number) => board[nr][nc] !== null && board[nr][nc]![0] !== color;

  if (type === 'P') {
    const dir = color === 'w' ? -1 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) moves.push([r + dir, c]);
    for (const dc of [-1, 1]) {
      if (inBounds(r + dir, c + dc) && isEnemy(r + dir, c + dc)) moves.push([r + dir, c + dc]);
    }
  } else if (type === 'N') {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const nr = r + dr; const nc = c + dc;
      if (inBounds(nr, nc) && (!board[nr][nc] || isEnemy(nr, nc))) moves.push([nr, nc]);
    }
  } else if (type === 'K') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr; const nc = c + dc;
        if (inBounds(nr, nc) && (!board[nr][nc] || isEnemy(nr, nc))) moves.push([nr, nc]);
      }
    }
  } else {
    const dirs = type === 'R'
      ? [[-1,0],[1,0],[0,-1],[0,1]]
      : [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of dirs) {
      let nr = r + dr; let nc = c + dc;
      while (inBounds(nr, nc)) {
        if (!board[nr][nc]) {
          moves.push([nr, nc]);
        } else {
          if (isEnemy(nr, nc)) moves.push([nr, nc]);
          break;
        }
        nr += dr; nc += dc;
      }
    }
  }
  return moves;
}

// --- Checkers 8x8 ---
export type CheckerPiece = 'w' | 'W' | 'b' | 'B' | null;

export function createInitialCheckers(): CheckerPiece[][] {
  const board: CheckerPiece[][] = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) {
        if (r < 3) board[r][c] = 'b';
        else if (r > 4) board[r][c] = 'w';
      }
    }
  }
  return board;
}

export interface CheckerMove {
  toR: number;
  toC: number;
  captureR?: number;
  captureC?: number;
}

export function getCheckerMoves(board: CheckerPiece[][], r: number, c: number): CheckerMove[] {
  const p = board[r]?.[c];
  if (!p) return [];
  const isWhite = p === 'w' || p === 'W';
  const isKing = p === 'W' || p === 'B';
  const rowDirs = isKing ? [-1, 1] : isWhite ? [-1] : [1];
  const moves: CheckerMove[] = [];

  for (const dr of rowDirs) {
    for (const dc of [-1, 1]) {
      const nr = r + dr; const nc = c + dc;
      if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
      if (!board[nr][nc]) {
        moves.push({ toR: nr, toC: nc });
      } else {
        const target = board[nr][nc]!;
        const enemy = isWhite ? (target === 'b' || target === 'B') : (target === 'w' || target === 'W');
        const jr = nr + dr; const jc = nc + dc;
        if (enemy && jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && !board[jr][jc]) {
          moves.push({ toR: jr, toC: jc, captureR: nr, captureC: nc });
        }
      }
    }
  }
  return moves;
}
