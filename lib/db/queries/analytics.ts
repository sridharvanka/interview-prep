import { getDb } from '../index';
import { isMastered, computeRetentionScore } from '@/lib/spaced-repetition/sm2';
import type { AnalyticsData, Role, ReviewLog, ReviewItem } from '../types';

export function getAnalytics(opts?: { role?: Role; periodDays?: number }): AnalyticsData {
  const db = getDb();
  const period = opts?.periodDays ?? 30;
  const roleFilter = opts?.role;

  // Streak
  const settings = db.prepare('SELECT streak_current, streak_longest, last_activity_date FROM user_settings WHERE id = 1').get() as Record<string, unknown>;

  // Coverage per role
  const roles: Role[] = ['PM', 'TPM', 'SWE', 'FSB'];
  const coverage = {} as AnalyticsData['coverage'];
  for (const role of roles) {
    const total = (db.prepare('SELECT COUNT(*) as c FROM topics WHERE role = ?').get(role) as { c: number }).c;
    const studied = (db.prepare('SELECT COUNT(*) as c FROM sr_cards s JOIN topics t ON t.id = s.topic_id WHERE t.role = ? AND s.total_reviews > 0').get(role) as { c: number }).c;
    const cards = db.prepare('SELECT s.ease_factor, s.repetitions FROM sr_cards s JOIN topics t ON t.id = s.topic_id WHERE t.role = ?').all(role) as { ease_factor: number; repetitions: number }[];
    const mastered = cards.filter(c => isMastered({ easeFactor: c.ease_factor, interval: 1, repetitions: c.repetitions })).length;
    coverage[role] = { total, studied, mastered };
  }

  // Retention per role
  const retention = {} as AnalyticsData['retention'];
  for (const role of roles) {
    const logs = db.prepare(`
      SELECT rl.quality FROM review_log rl
      JOIN topics t ON t.id = rl.topic_id
      WHERE t.role = ? AND rl.reviewed_at >= datetime('now', '-${period} days')
    `).all(role) as { quality: number }[];
    retention[role] = computeRetentionScore(logs.map(l => l.quality));
  }

  // Reviews per day (last 30 days)
  const reviewsPerDay = db.prepare(`
    SELECT date(reviewed_at) as date, COUNT(*) as count
    FROM review_log
    WHERE reviewed_at >= datetime('now', '-30 days')
    ${roleFilter ? "AND topic_id IN (SELECT id FROM topics WHERE role = '" + roleFilter + "')" : ''}
    GROUP BY date(reviewed_at)
    ORDER BY date
  `).all() as { date: string; count: number }[];

  // Category breakdown
  const categoryBreakdown = db.prepare(`
    SELECT t.role, t.category,
           AVG(s.ease_factor) as avgEF,
           COUNT(DISTINCT CASE WHEN s.total_reviews > 0 THEN t.id END) as topicsReviewed
    FROM topics t
    LEFT JOIN sr_cards s ON s.topic_id = t.id
    ${roleFilter ? `WHERE t.role = '${roleFilter}'` : ''}
    GROUP BY t.role, t.category
    ORDER BY t.role, t.category
  `).all() as { role: Role; category: string; avgEF: number; topicsReviewed: number }[];

  // Weak topics (lowest ease factor, due soon)
  const weakRows = db.prepare(`
    SELECT t.*, s.id as sr_id, s.ease_factor, s.interval, s.repetitions,
           s.next_review_at, s.last_reviewed_at, s.total_reviews, s.total_correct,
           0 as days_overdue
    FROM sr_cards s
    JOIN topics t ON t.id = s.topic_id
    WHERE s.total_reviews > 0
    ${roleFilter ? `AND t.role = '${roleFilter}'` : ''}
    ORDER BY s.ease_factor ASC
    LIMIT 5
  `).all() as Record<string, unknown>[];

  const weakTopics: ReviewItem[] = weakRows.map(row => ({
    topic: {
      id: row.id as number,
      title: row.title as string,
      description: row.description as string | null,
      role: row.role as Role,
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
    isOverdue: false,
    daysOverdue: 0,
  }));

  // Recent activity
  const recentActivity = db.prepare(`
    SELECT * FROM review_log ORDER BY reviewed_at DESC LIMIT 20
  `).all() as ReviewLog[];

  return {
    streak: {
      current: settings.streak_current as number,
      longest: settings.streak_longest as number,
      lastActivity: settings.last_activity_date as string | null,
    },
    coverage,
    retention,
    reviewsPerDay,
    categoryBreakdown,
    weakTopics,
    recentActivity,
  };
}
