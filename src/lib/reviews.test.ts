import { describe, expect, test } from 'vitest';
import {
  computeMonthlyDelta,
  computeMonthlyAverages,
  computeStarBreakdown,
  getBestReview,
  getWorstReview,
  type Review,
} from './reviews';

function review(overrides: Partial<Review> = {}): Review {
  return {
    reviewer: { displayName: 'Anonyme' },
    starRating: 'FIVE',
    createTime: '2026-08-01T10:00:00Z',
    ...overrides,
  };
}

describe('computeMonthlyDelta', () => {
  test('counts current and previous month reviews', () => {
    const now = new Date('2026-08-15T00:00:00Z');
    const reviews = [
      review({ createTime: '2026-08-01T00:00:00Z' }),
      review({ createTime: '2026-08-10T00:00:00Z' }),
      review({ createTime: '2026-07-05T00:00:00Z' }),
    ];

    const result = computeMonthlyDelta(reviews, now);

    expect(result.currentCount).toBe(2);
    expect(result.previousCount).toBe(1);
    expect(result.deltaAbsolute).toBe(1);
    expect(result.deltaPercent).toBe(100);
  });

  test('returns null percent when previous month has zero reviews', () => {
    const now = new Date('2026-08-15T00:00:00Z');
    const reviews = [review({ createTime: '2026-08-01T00:00:00Z' })];

    const result = computeMonthlyDelta(reviews, now);

    expect(result.currentCount).toBe(1);
    expect(result.previousCount).toBe(0);
    expect(result.deltaAbsolute).toBe(1);
    expect(result.deltaPercent).toBeNull();
  });

  test('ignores reviews outside current/previous month', () => {
    const now = new Date('2026-08-15T00:00:00Z');
    const reviews = [review({ createTime: '2025-01-01T00:00:00Z' })];

    const result = computeMonthlyDelta(reviews, now);

    expect(result.currentCount).toBe(0);
    expect(result.previousCount).toBe(0);
    expect(result.deltaAbsolute).toBe(0);
    expect(result.deltaPercent).toBeNull();
  });
});

describe('computeMonthlyAverages', () => {
  test('returns 12 months ending at now, oldest first, with null average when no reviews', () => {
    const now = new Date('2026-08-15T00:00:00Z');
    const reviews = [
      review({ createTime: '2026-08-01T00:00:00Z', starRating: 'FOUR' }),
      review({ createTime: '2026-08-05T00:00:00Z', starRating: 'TWO' }),
    ];

    const result = computeMonthlyAverages(reviews, now);

    expect(result).toHaveLength(12);
    expect(result[0].month).toBe('2025-09');
    expect(result[11].month).toBe('2026-08');
    expect(result[11].average).toBe(3);
    expect(result[11].count).toBe(2);
    expect(result[0].average).toBeNull();
    expect(result[0].count).toBe(0);
  });

  test('supports a custom monthsBack', () => {
    const now = new Date('2026-08-15T00:00:00Z');
    const result = computeMonthlyAverages([], now, 3);

    expect(result).toHaveLength(3);
    expect(result.map((m) => m.month)).toEqual(['2026-06', '2026-07', '2026-08']);
  });
});

describe('computeStarBreakdown', () => {
  test('counts and computes percent per star, ordered 5 to 1', () => {
    const reviews = [
      review({ starRating: 'FIVE' }),
      review({ starRating: 'FIVE' }),
      review({ starRating: 'FIVE' }),
      review({ starRating: 'ONE' }),
    ];

    const result = computeStarBreakdown(reviews);

    expect(result.map((r) => r.star)).toEqual([5, 4, 3, 2, 1]);
    expect(result[0]).toEqual({ star: 5, count: 3, percent: 75 });
    expect(result[4]).toEqual({ star: 1, count: 1, percent: 25 });
    expect(result[1]).toEqual({ star: 4, count: 0, percent: 0 });
  });

  test('returns all zeros for an empty list', () => {
    const result = computeStarBreakdown([]);
    expect(result.every((r) => r.count === 0 && r.percent === 0)).toBe(true);
  });
});

describe('getBestReview / getWorstReview', () => {
  test('picks highest and lowest rated review with a non-empty comment', () => {
    const best = review({ starRating: 'FIVE', comment: 'Excellent', reviewer: { displayName: 'A' } });
    const worst = review({ starRating: 'ONE', comment: 'Mauvais', reviewer: { displayName: 'B' } });
    const middle = review({ starRating: 'THREE', comment: 'Moyen', reviewer: { displayName: 'C' } });
    const reviews = [middle, best, worst];

    expect(getBestReview(reviews)).toBe(best);
    expect(getWorstReview(reviews)).toBe(worst);
  });

  test('ignores reviews without a comment', () => {
    const noComment = review({ starRating: 'FIVE', comment: undefined });
    const withComment = review({ starRating: 'THREE', comment: 'Correct' });
    const reviews = [noComment, withComment];

    expect(getBestReview(reviews)).toBe(withComment);
    expect(getWorstReview(reviews)).toBe(withComment);
  });

  test('picks the first review in array order on a tie', () => {
    const first = review({ starRating: 'FIVE', comment: 'Premier' });
    const second = review({ starRating: 'FIVE', comment: 'Deuxieme' });
    const reviews = [first, second];

    expect(getBestReview(reviews)).toBe(first);
  });

  test('returns null when no review has a comment', () => {
    const reviews = [review({ comment: undefined }), review({ comment: '' })];

    expect(getBestReview(reviews)).toBeNull();
    expect(getWorstReview(reviews)).toBeNull();
  });
});
