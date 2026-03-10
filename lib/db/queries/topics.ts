import { getDb } from '../index';
import type { Topic, Role, Difficulty } from '../types';

function mapTopic(row: Record<string, unknown>): Topic {
  return {
    id: row.id as number,
    title: row.title as string,
    description: row.description as string | null,
    role: row.role as Role,
    category: row.category as string,
    difficulty: row.difficulty as Difficulty,
    tags: JSON.parse((row.tags as string) || '[]'),
    isCustom: Boolean(row.is_custom),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export function getTopics(opts?: {
  role?: Role | 'all';
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): { topics: Topic[]; total: number } {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (opts?.role && opts.role !== 'all') {
    conditions.push('t.role = ?');
    params.push(opts.role);
  }
  if (opts?.category) {
    conditions.push('t.category = ?');
    params.push(opts.category);
  }
  if (opts?.search) {
    conditions.push('(t.title LIKE ? OR t.description LIKE ?)');
    params.push(`%${opts.search}%`, `%${opts.search}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = opts?.limit ?? 100;
  const offset = opts?.offset ?? 0;

  const total = (db.prepare(`SELECT COUNT(*) as c FROM topics t ${where}`).get(...params) as { c: number }).c;
  const rows = db.prepare(`
    SELECT t.*, s.next_review_at, s.ease_factor, s.repetitions
    FROM topics t
    LEFT JOIN sr_cards s ON s.topic_id = t.id
    ${where}
    ORDER BY t.role, t.category, t.title
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset) as Record<string, unknown>[];

  return { topics: rows.map(mapTopic), total };
}

export function getTopicById(id: number): Topic | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM topics WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? mapTopic(row) : null;
}

export function createTopic(data: {
  title: string;
  description?: string;
  role: Role;
  category: string;
  difficulty?: Difficulty;
  tags?: string[];
}): Topic {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO topics (title, description, role, category, difficulty, tags, is_custom)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `).run(
    data.title,
    data.description ?? null,
    data.role,
    data.category,
    data.difficulty ?? 'medium',
    JSON.stringify(data.tags ?? []),
  );

  // Initialize sr_card
  db.prepare(`
    INSERT INTO sr_cards (topic_id, ease_factor, interval, repetitions, next_review_at)
    VALUES (?, 2.5, 1, 0, datetime('now'))
  `).run(result.lastInsertRowid);

  return getTopicById(result.lastInsertRowid as number)!;
}

export function updateTopic(
  id: number,
  data: Partial<{ title: string; description: string; difficulty: Difficulty; tags: string[] }>
): Topic | null {
  const db = getDb();
  const fields: string[] = [];
  const params: unknown[] = [];

  if (data.title !== undefined) { fields.push('title = ?'); params.push(data.title); }
  if (data.description !== undefined) { fields.push('description = ?'); params.push(data.description); }
  if (data.difficulty !== undefined) { fields.push('difficulty = ?'); params.push(data.difficulty); }
  if (data.tags !== undefined) { fields.push('tags = ?'); params.push(JSON.stringify(data.tags)); }

  if (fields.length === 0) return getTopicById(id);

  fields.push("updated_at = datetime('now')");
  params.push(id);

  db.prepare(`UPDATE topics SET ${fields.join(', ')} WHERE id = ?`).run(...params);
  return getTopicById(id);
}

export function deleteTopic(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM topics WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getStudyContent(topicId: number, contentType = 'deep_dive') {
  const db = getDb();
  return db.prepare(
    'SELECT * FROM study_content WHERE topic_id = ? AND content_type = ?'
  ).get(topicId, contentType) as Record<string, unknown> | undefined;
}

export function upsertStudyContent(topicId: number, content: string, contentType = 'deep_dive') {
  const db = getDb();
  db.prepare(`
    INSERT INTO study_content (topic_id, content_type, content, model_used)
    VALUES (?, ?, ?, 'claude-sonnet-4-6')
    ON CONFLICT(topic_id, content_type) DO UPDATE SET
      content = excluded.content,
      model_used = excluded.model_used,
      created_at = datetime('now')
  `).run(topicId, contentType, content);
}
