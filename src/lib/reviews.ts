export type StarRating = 'ONE' | 'TWO' | 'THREE' | 'FOUR' | 'FIVE';

export type Review = {
  reviewer: { displayName: string };
  starRating: StarRating;
  comment?: string;
  createTime: string;
};

const STAR_TO_NUMBER: Record<StarRating, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

export function starToNumber(s: StarRating): number {
  return STAR_TO_NUMBER[s];
}

export function computeAverageRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + starToNumber(r.starRating), 0);
  return sum / reviews.length;
}

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function computeMonthlyDelta(
  reviews: Review[],
  now: Date,
): { currentCount: number; previousCount: number; deltaAbsolute: number; deltaPercent: number | null } {
  const currentKey = monthKey(now);
  const previousMonthDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const previousKey = monthKey(previousMonthDate);

  let currentCount = 0;
  let previousCount = 0;
  for (const r of reviews) {
    const key = monthKey(new Date(r.createTime));
    if (key === currentKey) currentCount++;
    else if (key === previousKey) previousCount++;
  }

  const deltaAbsolute = currentCount - previousCount;
  const deltaPercent = previousCount === 0 ? null : Math.round((deltaAbsolute / previousCount) * 100);

  return { currentCount, previousCount, deltaAbsolute, deltaPercent };
}

export function computeMonthlyAverages(
  reviews: Review[],
  now: Date,
  monthsBack = 12,
): Array<{ month: string; average: number | null; count: number }> {
  const buckets = new Map<string, number[]>();
  for (const r of reviews) {
    const key = monthKey(new Date(r.createTime));
    const bucket = buckets.get(key);
    if (bucket) bucket.push(starToNumber(r.starRating));
    else buckets.set(key, [starToNumber(r.starRating)]);
  }

  const result: Array<{ month: string; average: number | null; count: number }> = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = monthKey(date);
    const ratings = buckets.get(key);
    result.push({
      month: key,
      average: ratings ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
      count: ratings?.length ?? 0,
    });
  }
  return result;
}

const ALL_STARS: StarRating[] = ['FIVE', 'FOUR', 'THREE', 'TWO', 'ONE'];

export function computeStarBreakdown(
  reviews: Review[],
): Array<{ star: 1 | 2 | 3 | 4 | 5; count: number; percent: number }> {
  const total = reviews.length;
  return ALL_STARS.map((starRating) => {
    const count = reviews.filter((r) => r.starRating === starRating).length;
    return {
      star: starToNumber(starRating) as 1 | 2 | 3 | 4 | 5,
      count,
      percent: total === 0 ? 0 : Math.round((count / total) * 100),
    };
  });
}

function hasComment(r: Review): boolean {
  return Boolean(r.comment && r.comment.trim().length > 0);
}

export function getBestReview(reviews: Review[]): Review | null {
  const candidates = reviews.filter(hasComment);
  if (candidates.length === 0) return null;
  return candidates.reduce((best, r) =>
    starToNumber(r.starRating) > starToNumber(best.starRating) ? r : best,
  );
}

export function getWorstReview(reviews: Review[]): Review | null {
  const candidates = reviews.filter(hasComment);
  if (candidates.length === 0) return null;
  return candidates.reduce((worst, r) =>
    starToNumber(r.starRating) < starToNumber(worst.starRating) ? r : worst,
  );
}
