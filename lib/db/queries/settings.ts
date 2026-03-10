import { getDb } from '../index';
import type { UserSettings, Role, SM2Mode } from '../types';

function mapSettings(row: Record<string, unknown>): UserSettings {
  return {
    id: 1,
    activeRole: row.active_role as Role | 'all',
    dailyReviewTarget: row.daily_review_target as number,
    dailyNewTopics: row.daily_new_topics as number,
    streakCurrent: row.streak_current as number,
    streakLongest: row.streak_longest as number,
    lastActivityDate: row.last_activity_date as string | null,
    onboardingComplete: Boolean(row.onboarding_complete),
    weightPm: row.weight_pm as number,
    weightTpm: row.weight_tpm as number,
    weightSwe: row.weight_swe as number,
    dailyCapPm: row.daily_cap_pm as number,
    dailyCapTpm: row.daily_cap_tpm as number,
    dailyCapSwe: row.daily_cap_swe as number,
    sm2Mode: row.sm2_mode as SM2Mode,
    disabledCategories: JSON.parse((row.disabled_categories as string) || '[]'),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export function getSettings(): UserSettings {
  const db = getDb();
  const row = db.prepare('SELECT * FROM user_settings WHERE id = 1').get() as Record<string, unknown>;
  return mapSettings(row);
}

export function updateSettings(
  data: Partial<{
    activeRole: Role | 'all';
    dailyReviewTarget: number;
    dailyNewTopics: number;
    onboardingComplete: boolean;
    weightPm: number;
    weightTpm: number;
    weightSwe: number;
    dailyCapPm: number;
    dailyCapTpm: number;
    dailyCapSwe: number;
    sm2Mode: SM2Mode;
    disabledCategories: string[];
  }>
): UserSettings {
  const db = getDb();
  const fields: string[] = [];
  const params: unknown[] = [];

  const fieldMap: Record<string, string> = {
    activeRole: 'active_role',
    dailyReviewTarget: 'daily_review_target',
    dailyNewTopics: 'daily_new_topics',
    onboardingComplete: 'onboarding_complete',
    weightPm: 'weight_pm',
    weightTpm: 'weight_tpm',
    weightSwe: 'weight_swe',
    dailyCapPm: 'daily_cap_pm',
    dailyCapTpm: 'daily_cap_tpm',
    dailyCapSwe: 'daily_cap_swe',
    sm2Mode: 'sm2_mode',
    disabledCategories: 'disabled_categories',
  };

  for (const [key, col] of Object.entries(fieldMap)) {
    if (data[key as keyof typeof data] !== undefined) {
      fields.push(`${col} = ?`);
      const val = data[key as keyof typeof data];
      params.push(Array.isArray(val) ? JSON.stringify(val) : typeof val === 'boolean' ? (val ? 1 : 0) : val);
    }
  }

  if (fields.length === 0) return getSettings();

  fields.push("updated_at = datetime('now')");
  params.push(1);

  db.prepare(`UPDATE user_settings SET ${fields.join(', ')} WHERE id = ?`).run(...params);
  return getSettings();
}
