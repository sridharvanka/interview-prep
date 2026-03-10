import type { Quality, SM2Mode } from '@/lib/db/types';

export interface SM2Card {
  easeFactor: number;
  interval: number;
  repetitions: number;
}

export interface SM2Result extends SM2Card {
  nextReviewAt: Date;
}

// Interval multipliers per mode
const MODE_MULTIPLIERS: Record<SM2Mode, number> = {
  gentle: 0.7,      // Slower ramp-up, more frequent reviews
  normal: 1.0,
  aggressive: 1.4,  // Faster ramp-up, fewer reviews
};

/**
 * SM-2 Algorithm
 *
 * quality: 0 = complete blackout
 *          1 = incorrect, but recognized when shown
 *          2 = incorrect, but felt easy
 *          3 = correct with serious difficulty
 *          4 = correct after hesitation
 *          5 = perfect, instant recall
 */
export function computeSM2(
  card: SM2Card,
  quality: Quality,
  mode: SM2Mode = 'normal'
): SM2Result {
  let { easeFactor, interval, repetitions } = card;
  const multiplier = MODE_MULTIPLIERS[mode];

  if (quality < 3) {
    // Failed recall: reset
    repetitions = 0;
    interval = 1;
  } else {
    // Successful recall
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = Math.round(6 * multiplier);
    } else {
      interval = Math.round(interval * easeFactor * multiplier);
    }
    repetitions += 1;
  }

  // Update ease factor (applies regardless)
  // EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02))
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Math.max(1.3, easeFactor);
  easeFactor = Math.round(easeFactor * 100) / 100;

  // Clamp interval
  interval = Math.max(1, Math.min(interval, 365));

  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + interval);
  nextReviewAt.setHours(0, 0, 0, 0);

  return { easeFactor, interval, repetitions, nextReviewAt };
}

/** Topic is mastered when EF >= 2.5 and at least 3 consecutive correct recalls */
export function isMastered(card: SM2Card): boolean {
  return card.easeFactor >= 2.5 && card.repetitions >= 3;
}

/** Retention score 0-100 based on average quality of recent reviews */
export function computeRetentionScore(recentQualities: number[]): number {
  if (recentQualities.length === 0) return 0;
  const avg = recentQualities.reduce((a, b) => a + b, 0) / recentQualities.length;
  return Math.round((avg / 5) * 100);
}

/** Map a quiz percentage score (0-100) to SM-2 quality (0-5) */
export function quizScoreToQuality(percent: number): Quality {
  if (percent >= 90) return 5;
  if (percent >= 75) return 4;
  if (percent >= 60) return 3;
  if (percent >= 40) return 2;
  if (percent >= 20) return 1;
  return 0;
}

/** Human-readable label for next review timing */
export function formatNextReview(nextReviewAt: string): string {
  const next = new Date(nextReviewAt);
  const now = new Date();
  const diffMs = next.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Due now';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < 14) return 'Next week';
  if (diffDays < 30) return `In ${Math.round(diffDays / 7)} weeks`;
  if (diffDays < 365) return `In ${Math.round(diffDays / 30)} months`;
  return 'In 1+ year';
}
