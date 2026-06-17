import { describe, it, expect } from 'vitest';
import {
  INGREDIENTS,
  RATINGS,
  MAX_SCORE,
  calcScore,
  getRating,
} from '../../sandwich-logic.js';

// ── INGREDIENTS ──────────────────────────────────────────────────────────────

describe('INGREDIENTS', () => {
  it('contains exactly 8 ingredients', () => {
    expect(INGREDIENTS).toHaveLength(8);
  });

  it('every ingredient has id, label, points, layerClass', () => {
    for (const ing of INGREDIENTS) {
      expect(typeof ing.id).toBe('string');
      expect(typeof ing.label).toBe('string');
      expect(typeof ing.layerClass).toBe('string');
      expect(typeof ing.points).toBe('number');
      expect(ing.points).toBeGreaterThan(0);
    }
  });

  it('all IDs are unique', () => {
    const ids = INGREDIENTS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('contains the expected ingredient IDs', () => {
    const ids = INGREDIENTS.map((i) => i.id);
    expect(ids).toContain('lettuce');
    expect(ids).toContain('tomato');
    expect(ids).toContain('cheese');
    expect(ids).toContain('ham');
    expect(ids).toContain('bacon');
    expect(ids).toContain('pickles');
    expect(ids).toContain('onion');
    expect(ids).toContain('sauce');
  });
});

// ── MAX_SCORE ────────────────────────────────────────────────────────────────

describe('MAX_SCORE', () => {
  it('equals the sum of all ingredient points', () => {
    const expected = INGREDIENTS.reduce((sum, ing) => sum + ing.points, 0);
    expect(MAX_SCORE).toBe(expected);
  });

  it('is exactly 100', () => {
    expect(MAX_SCORE).toBe(100);
  });
});

// ── calcScore ────────────────────────────────────────────────────────────────

describe('calcScore', () => {
  it('returns 0 for an empty set', () => {
    expect(calcScore(new Set())).toBe(0);
  });

  it('returns the correct points for a single ingredient', () => {
    expect(calcScore(new Set(['lettuce']))).toBe(10);
    expect(calcScore(new Set(['tomato']))).toBe(12);
    expect(calcScore(new Set(['cheese']))).toBe(15);
    expect(calcScore(new Set(['ham']))).toBe(18);
    expect(calcScore(new Set(['bacon']))).toBe(20);
    expect(calcScore(new Set(['pickles']))).toBe(8);
    expect(calcScore(new Set(['onion']))).toBe(7);
    expect(calcScore(new Set(['sauce']))).toBe(10);
  });

  it('sums correctly for two ingredients', () => {
    expect(calcScore(new Set(['lettuce', 'tomato']))).toBe(22);  // 10 + 12
    expect(calcScore(new Set(['cheese', 'bacon']))).toBe(35);    // 15 + 20
  });

  it('sums correctly for several ingredients', () => {
    // lettuce(10) + cheese(15) + ham(18) = 43
    expect(calcScore(new Set(['lettuce', 'cheese', 'ham']))).toBe(43);
  });

  it('returns MAX_SCORE when all ingredients are active', () => {
    const allIds = new Set(INGREDIENTS.map((i) => i.id));
    expect(calcScore(allIds)).toBe(MAX_SCORE);
  });

  it('silently ignores unknown ingredient IDs', () => {
    expect(calcScore(new Set(['unknown', 'lettuce']))).toBe(10);
  });

  it('Set semantics prevent double-counting the same ID', () => {
    // A Set cannot hold duplicates, so this just equals one lettuce
    const s = new Set(['lettuce', 'lettuce']);
    expect(calcScore(s)).toBe(10);
  });
});

// ── getRating ────────────────────────────────────────────────────────────────

describe('getRating', () => {
  it('score 0 → empty-state prompt', () => {
    expect(getRating(0).text).toBe('Add ingredients to start your sandwich!');
  });

  it('score 1 → first active tier', () => {
    expect(getRating(1).text).toContain('lonely bread');
  });

  it('score 19 → still first active tier', () => {
    expect(getRating(19).text).toContain('lonely bread');
  });

  it('score 20 → second tier', () => {
    expect(getRating(20).text).toContain('Keep stacking');
  });

  it('score 39 → still second tier', () => {
    expect(getRating(39).text).toContain('Keep stacking');
  });

  it('score 40 → proper sandwich tier', () => {
    expect(getRating(40).text).toContain('proper sandwich');
  });

  it('score 60 → seriously tasty tier', () => {
    expect(getRating(60).text).toContain('seriously tasty');
  });

  it('score 80 → legendary tier', () => {
    expect(getRating(80).text).toContain('Legendary');
  });

  it('score 100 → ULTIMATE tier', () => {
    expect(getRating(100).text).toContain('ULTIMATE SANDWICH');
  });

  it('score above 100 → still ULTIMATE tier', () => {
    expect(getRating(200).text).toContain('ULTIMATE SANDWICH');
  });

  it('every integer score 0–100 maps to a rating (no gaps)', () => {
    for (let s = 0; s <= 100; s++) {
      expect(getRating(s), `score ${s} has no rating`).not.toBeNull();
    }
  });

  it('rating tier ranges do not overlap', () => {
    for (let i = 0; i < RATINGS.length - 1; i++) {
      expect(RATINGS[i].max).toBeLessThan(RATINGS[i + 1].min);
    }
  });
});
