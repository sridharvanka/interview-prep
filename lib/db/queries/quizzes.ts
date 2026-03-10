import { getDb } from '../index';
import type { QuizSession, QuizQuestion, Role } from '../types';

function mapSession(row: Record<string, unknown>): QuizSession {
  return {
    id: row.id as number,
    role: row.role as Role,
    category: row.category as string | null,
    topicId: row.topic_id as number | null,
    status: row.status as 'active' | 'completed' | 'abandoned',
    totalQuestions: row.total_questions as number,
    questionsDone: row.questions_done as number,
    totalScore: row.total_score as number,
    maxScore: row.max_score as number,
    startedAt: row.started_at as string,
    completedAt: row.completed_at as string | null,
  };
}

function mapQuestion(row: Record<string, unknown>): QuizQuestion {
  return {
    id: row.id as number,
    sessionId: row.session_id as number,
    topicId: row.topic_id as number | null,
    questionText: row.question_text as string,
    questionType: row.question_type as QuizQuestion['questionType'],
    userAnswer: row.user_answer as string | null,
    score: row.score as number | null,
    feedback: row.feedback as string | null,
    modelScoreRationale: row.model_score_rationale as string | null,
    questionOrder: row.question_order as number,
    answeredAt: row.answered_at as string | null,
    createdAt: row.created_at as string,
  };
}

export function createQuizSession(data: {
  role: Role;
  category?: string;
  topicId?: number;
  totalQuestions?: number;
}): QuizSession {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO quiz_sessions (role, category, topic_id, total_questions)
    VALUES (?, ?, ?, ?)
  `).run(
    data.role,
    data.category ?? null,
    data.topicId ?? null,
    data.totalQuestions ?? 5,
  );
  return getQuizSession(result.lastInsertRowid as number)!;
}

export function getQuizSession(id: number): QuizSession | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM quiz_sessions WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? mapSession(row) : null;
}

export function getQuizQuestions(sessionId: number): QuizQuestion[] {
  const db = getDb();
  const rows = db.prepare(
    'SELECT * FROM quiz_questions WHERE session_id = ? ORDER BY question_order ASC'
  ).all(sessionId) as Record<string, unknown>[];
  return rows.map(mapQuestion);
}

export function insertQuizQuestion(data: {
  sessionId: number;
  topicId?: number;
  questionText: string;
  questionType?: string;
  questionOrder: number;
}): QuizQuestion {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO quiz_questions (session_id, topic_id, question_text, question_type, question_order)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    data.sessionId,
    data.topicId ?? null,
    data.questionText,
    data.questionType ?? 'open_ended',
    data.questionOrder,
  );
  const row = db.prepare('SELECT * FROM quiz_questions WHERE id = ?').get(result.lastInsertRowid) as Record<string, unknown>;
  return mapQuestion(row);
}

export function saveQuizAnswer(questionId: number, answer: string): void {
  const db = getDb();
  db.prepare(`
    UPDATE quiz_questions SET user_answer = ?, answered_at = datetime('now') WHERE id = ?
  `).run(answer, questionId);
}

export function saveQuizEvaluation(
  questionId: number,
  score: number,
  feedback: string,
  rationale?: string
): void {
  const db = getDb();
  db.prepare(`
    UPDATE quiz_questions SET score = ?, feedback = ?, model_score_rationale = ? WHERE id = ?
  `).run(score, feedback, rationale ?? null, questionId);

  // Update session totals
  const q = db.prepare('SELECT session_id FROM quiz_questions WHERE id = ?').get(questionId) as { session_id: number };
  db.prepare(`
    UPDATE quiz_sessions SET
      questions_done = questions_done + 1,
      total_score    = total_score + ?,
      max_score      = max_score + 10
    WHERE id = ?
  `).run(score, q.session_id);

  // Check if session is complete
  const session = db.prepare('SELECT * FROM quiz_sessions WHERE id = ?').get(q.session_id) as Record<string, unknown>;
  if ((session.questions_done as number) >= (session.total_questions as number)) {
    db.prepare(`
      UPDATE quiz_sessions SET status = 'completed', completed_at = datetime('now') WHERE id = ?
    `).run(q.session_id);
  }
}

export function updateSessionStatus(sessionId: number, status: 'abandoned'): void {
  const db = getDb();
  db.prepare("UPDATE quiz_sessions SET status = ? WHERE id = ?").run(status, sessionId);
}

export function getRecentQuizSessions(role?: Role, limit = 10): QuizSession[] {
  const db = getDb();
  const where = role ? 'WHERE role = ?' : '';
  const params = role ? [role, limit] : [limit];
  const rows = db.prepare(`
    SELECT * FROM quiz_sessions ${where} ORDER BY started_at DESC LIMIT ?
  `).all(...params) as Record<string, unknown>[];
  return rows.map(mapSession);
}
