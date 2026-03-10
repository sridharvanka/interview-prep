import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { createStreamingResponse } from '@/lib/claude/streaming';
import { buildTrendsPrompt } from '@/lib/claude/prompts/trends';
import { ROLE_CONTEXTS, SHARED_CONTEXT } from '@/lib/claude/client';
import type { Role } from '@/lib/db/types';

export async function GET(req: NextRequest) {
  const db = getDb();
  const { searchParams } = req.nextUrl;
  const role = searchParams.get('role');
  const where = role && role !== 'all' ? 'WHERE role = ?' : '';
  const params = role && role !== 'all' ? [role] : [];
  const rows = db.prepare(`
    SELECT * FROM trend_reports ${where}
    ORDER BY is_pinned DESC, generated_at DESC LIMIT 20
  `).all(...params);
  return NextResponse.json({ reports: rows });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { role, topicArea, forceRefresh } = body;
  const db = getDb();

  // Check cache (7 days)
  if (!forceRefresh) {
    const cached = db.prepare(`
      SELECT * FROM trend_reports
      WHERE role = ? AND (? IS NULL OR topic_area = ?)
        AND generated_at >= datetime('now', '-7 days')
      ORDER BY generated_at DESC LIMIT 1
    `).get(role, topicArea ?? null, topicArea ?? null) as Record<string, unknown> | undefined;

    if (cached) {
      return new Response(cached.content as string, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }

  const prompt = buildTrendsPrompt({ role, topicArea });
  const systemRole = role === 'all' ? 'PM' : (role as Role);

  return createStreamingResponse(
    [{ role: 'user', content: prompt }],
    `${ROLE_CONTEXTS[systemRole]}\n\n${SHARED_CONTEXT}`,
    2500,
    async (fullText) => {
      db.prepare(`
        INSERT INTO trend_reports (role, topic_area, content, key_points, sources_noted)
        VALUES (?, ?, ?, '[]', '[]')
      `).run(role, topicArea ?? `${role} Trends ${new Date().toLocaleDateString()}`, fullText);
    }
  );
}
