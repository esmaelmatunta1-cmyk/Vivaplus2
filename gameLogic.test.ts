import test from 'node:test';
import assert from 'node:assert/strict';
import {
  boxesOverlap,
  calculateGuessScore,
  calculateHandValue,
  calculateMemoryMatchPoints,
  calculatePuzzleWinBonus,
  canSlideTile,
  createInitialCheckers,
  createInitialMiniChess,
  createMathQuestion,
  createMemoryDeck,
  createShuffledPuzzle,
  evaluateNumberGuess,
  findColorCluster,
  formatTimer,
  getCheckerMoves,
  getMiniChessMoves,
  isPuzzleSolvable,
  isPuzzleSolved,
  scrambleWord,
  slideTile,
  SOLVED_PUZZLE,
} from './gameLogic';
import { evaluateSafeArithmetic, generateLocalMathReply } from './chatEngine';

test('formatTimer formats seconds cleanly', () => {
  assert.equal(formatTimer(0), '00:00');
  assert.equal(formatTimer(65), '01:05');
  assert.equal(formatTimer(-5), '00:00');
});

test('Memory deck has 8 matching pairs', () => {
  const deck = createMemoryDeck(() => 0.35);
  assert.equal(deck.length, 16);
  const map = new Map<string, number>();
  for (const c of deck) map.set(c.symbol, (map.get(c.symbol) ?? 0) + 1);
  assert.equal(map.size, 8);
  assert.equal(calculateMemoryMatchPoints(2), 45);
});

test('Sliding puzzle solvability and non-wrapping moves', () => {
  assert.equal(isPuzzleSolved(SOLVED_PUZZLE), true);
  assert.equal(isPuzzleSolvable([1, 2, 3, 4, 5, 6, 8, 7, 0]), false);
  const board = [1, 2, 0, 3, 4, 5, 6, 7, 8];
  assert.equal(canSlideTile(board, 3), false);
  assert.equal(slideTile(board, 1)?.[1], 0);
  const shuffled = createShuffledPuzzle(32, () => 0.5);
  assert.equal(isPuzzleSolvable(shuffled), true);
  assert.equal(calculatePuzzleWinBonus(10), 220);
});

test('Boxes overlap, Quick Math, Number Guess, Word Scramble', () => {
  assert.equal(boxesOverlap({ x: 0, y: 0, w: 20, h: 20 }, { x: 18, y: 0, w: 20, h: 20 }, 2), false);
  const q = createMathQuestion(2, () => 0.5);
  assert.equal(q.options.length, 4);
  assert.equal(q.options.includes(q.answer), true);
  assert.equal(evaluateNumberGuess(40, 50), 'low');
  assert.equal(evaluateNumberGuess(60, 50), 'high');
  assert.equal(evaluateNumberGuess(50, 50), 'exact');
  assert.equal(calculateGuessScore(1), 220);
  const sc = scrambleWord('VIVA', () => 0.2);
  assert.equal(sc.length, 4);
});

test('Blackjack 21 Ace adjustment', () => {
  assert.equal(calculateHandValue([{ suit: '♠', rank: 'A', value: 11 }, { suit: '♥', rank: 'K', value: 10 }]), 21);
  assert.equal(calculateHandValue([{ suit: '♠', rank: 'A', value: 11 }, { suit: '♥', rank: '9', value: 9 }, { suit: '♣', rank: '5', value: 5 }]), 15);
});

test('Color block cluster flood fill', () => {
  const g = [[1, 1, 2], [1, 0, 2], [3, 3, 2]];
  assert.equal(findColorCluster(g, 0, 0).length, 3);
  assert.equal(findColorCluster(g, 0, 2).length, 3);
});

test('Mini Chess and Checkers initial moves', () => {
  const chess = createInitialMiniChess();
  assert.equal(getMiniChessMoves(chess, 4, 0).length, 1);
  const checkers = createInitialCheckers();
  assert.equal(getCheckerMoves(checkers, 5, 0).length, 1);
});

test('Safe arithmetic evaluator', () => {
  assert.equal(evaluateSafeArithmetic('Quanto é (12 + 8) / 4?')?.value, 5);
  assert.equal(evaluateSafeArithmetic('24 * 15')?.value, 360);
  assert.equal(evaluateSafeArithmetic('10 / 0'), null);
  assert.equal(generateLocalMathReply('20% de 150'), '20% de 150 = 30');
});
