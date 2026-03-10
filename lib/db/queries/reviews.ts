import { getDb } from '../index';
import { computeSM2 } from '@/lib/spaced-repetition/sm2';
import type { SRCard, ReviewItem, ReviewLog, Quality, SM2Mode } from '../types';

function mapSRCard(row: Record<string, unknown>): SRCard {
  return {
    id: row.id as number,
    topicId: row.topic_id as number,
    easeFactor: row.ease_factor as number,
    interval: row.interval as number,
    repetitions: row.repetitions as number,
    nextReviewAt: row.next_review_at as string,
    lastReviewedAt: row.last_reviewed_at as string | null,
    totalReviews: row.total_reviews as number,
    totalCorrect: row.total_correct as number,
  };
}

function mapReviewLog(row: Record<string, unknown>): ReviewLog {
  return {
    id: row.id as number,
    topicId: row.topic_id as number,
    quality: row.quality as Quality,
    easeFactorBefore: row.ease_factor_before as number,
    intervalBefore: row.interval_before as number,
    easeFactorAfter: row.ease_factor_after as number,
    intervalAfter: row.interval_after as number,
    reviewedAt: row.reviewed_at as string,
    sessionType: row.session_type as 'review' | 'quiz' | 'study',
  };
}

export function getDueReviews(opts?: { role?: string; limit?: number }): ReviewItem[] {
  const db = getDb();
  const conditions = ["s.next_review_at <= datetime('now', '+1 day')"];
  const params: unknown[] = [];

  if (opts?.role && opts.role !== 'all') {
    conditions.push('t.role = ?');
    params.push(opts.role);
  }

  const rows = db.prepare(`
    SELECT t.*, s.id as sr_id, s.ease_factor, s.interval, s.repetitions,
           s.next_review_at, s.last_reviewed_at, s.total_reviews, s.total_correct,
           CAST((julianday('now') - julianday(s.next_review_at)) AS INTEGER) as days_overdue
    FROM sr_cards s
    JOIN topics t ON t.id = s.topic_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY s.next_review_at ASC
    LIMIT ?
  `).all(...params, opts?.limit ?? 200) as Record<string, unknown>[];

  return rows.map((row) => ({
    topic: {
      id: row.id as number,
      title: row.title as string,
      description: row.description as string | null,
      role: row.role as 'PM' | 'TPM' | 'SWE',
      category: row.category as string,
      difficulty: row.difficulty as 'easy' | 'medium' | 'hard',
      tags: JSON.parse((row.tags as string) || '[]'),
      isCustom: Boolean(row.is_custom),
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    },
    srCard: {
      id: row.sr_id as number,
      topicId: row.id as number,
      easeFactor: row.ease_factor as number,
      interval: row.interval as number,
      repetitions: row.repetitions as number,
      nextReviewAt: row.next_review_at as string,
      lastReviewedAt: row.last_reviewed_at as string | null,
      totalReviews: row.total_reviews as number,
      totalCorrect: row.total_correct as number,
    },
    isOverdue: (row.days_overdue as number) > 0,
    daysOverdue: Math.max(0, row.days_overdue as number),
  }));
}

export function getSRCard(topicId: number): SRCard | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM sr_cards WHERE topic_id = ?').get(topicId) as Record<string, unknown> | undefined;
  return row ? mapSRCard(row) : null;
}

export function submitReview(
  topicId: number,
  quality: Quality,
  sessionType: 'review' | 'quiz' | 'study' = 'review',
  sm2Mode: SM2Mode = 'normal'
): { srCard: SRCard; reviewLog: ReviewLog } {
  const db = getDb();

  const card = getSRCard(topicId);
  if (!card) throw new Error(`No SR card for topic ${topicId}`);

  const result = computeSM2(
    { easeFactor: card.easeFactor, interval: card.interval, repetitions: card.repetitions },
    quality,
    sm2Mode
  );

  const nextReviewStr = result.nextReviewAt.toISOString().split('T')[0];

  // Update SR card
  db.prepare(`
    UPDATE sr_cards SET
      ease_factor      = ?,
      interval         = ?,
      repetitions      = ?,
      next_review_at   = ?,
      last_reviewed_at = datetime('now'),
      total_reviews    = total_reviews + 1,
      total_correct    = total_correct + ?,
      updated_at       = datetime('now')
    WHERE topic_id = ?
  `).run(
    result.easeFactor,
    result.interval,
    result.repetitions,
    nextReviewStr,
    quality >= 3 ? 1 : 0,
    topicId,
  );

  // Insert review log
  const logResult = db.prepare(`
    INSERT INTO review_log (
      topic_id, quality,
      ease_factor_before, interval_before,
      ease_factor_after, interval_after,
      session_type
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    topicId, quality,
    card.easeFactor, card.interval,
    result.easeFactor, result.interval,
    sessionType,
  );

  // Update streak
  updateStreak(db);

  const updatedCard = getSRCard(topicId)!;
  const log = db.prepare('SELECT * FROM review_log WHERE id = ?').get(logResult.lastInsertRowid) as Record<string, unknown>;

  return { srCard: updatedCard, reviewLog: mapReviewLog(log) };
}

function updateStreak(db: ReturnType<typeof getDb>) {
  const settings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get() as Record<string, unknown>;
  const today = new Date().toISOString().split('T')[0];
  const lastActivity = settings.last_activity_date as string | null;

  if (lastActivity === today) return; // Already updated today

  let newStreak = (settings.streak_current as number) + 1;

  // If last activity was not yesterday, reset streak
  if (lastActivity) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    if (lastActivity !== yesterdayStr) {
      newStreak = 1;
    }
  } else {
    newStreak = 1;
  }

  const longest = Math.max(newStreak, settings.streak_longest as number);

  db.prepare(`
    UPDATE user_settings SET
      streak_current = ?,
      streak_longest = ?,
      last_activity_date = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(newStreak, longest, today);
}

export function getReviewHistory(topicId: number): ReviewLog[] {
  const db = getDb();
  const rows = db.prepare(
    'SELECT * FROM review_log WHERE topic_id = ? ORDER BY reviewed_at DESC LIMIT 50'
  ).all(topicId) as Record<string, unknown>[];
  return rows.map(mapReviewLog);
}

export function getUpcomingReviewCounts(days = 14): { date: string; count: number }[] {
  const db = getDb();
  return db.prepare(`
    SELECT date(next_review_at) as date, COUNT(*) as count
    FROM sr_cards
    WHERE date(next_review_at) BETWEEN date('now') AND date('now', '+${days} days')
    GROUP BY date(next_review_at)
    ORDER BY date
  `).all() as { date: string; count: number }[];
}
