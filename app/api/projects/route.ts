import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { createStreamingResponse } from '@/lib/claude/streaming';
import { buildProjectSuggestionsPrompt } from '@/lib/claude/prompts/projects';
import { ROLE_CONTEXTS, SHARED_CONTEXT } from '@/lib/claude/client';
import type { Role } from '@/lib/db/types';

export async function GET(req: NextRequest) {
  const db = getDb();
  const { searchParams } = req.nextUrl;
  const role = searchParams.get('role');
  const where = role && role !== 'all' ? 'WHERE role = ?' : '';
  const params = role && role !== 'all' ? [role] : [];
  const rows = db.prepare(`SELECT * FROM project_suggestions ${where} ORDER BY generated_at DESC LIMIT 50`).all(...params);
  return NextResponse.json({ projects: rows });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { role, category, existingTitles } = body;
  const db = getDb();

  const prompt = buildProjectSuggestionsPrompt({ role, category, existingTitles });

  return createStreamingResponse(
    [{ role: 'user', content: prompt }],
    `${ROLE_CONTEXTS[role as Role]}\n\n${SHARED_CONTEXT}`,
    2000,
    async (fullText) => {
      // Parse projects from markdown and save to DB
      const projectBlocks = fullText.split(/---/).filter(b => b.trim().length > 50);
      const insert = db.prepare(`
        INSERT INTO project_suggestions (role, category, title, description, difficulty, estimated_hours, skills_covered)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const block of projectBlocks) {
        const titleMatch = block.match(/###\s+(.+)/);
        const difficultyMatch = block.match(/\*\*Difficulty:\*\*\s*(\w+)/i);
        const hoursMatch = block.match(/(\d+)-?(\d+)?\s*hours?/i);
        const skillsMatch = block.match(/\*\*Skills Practiced:\*\*\s*(.+)/i);

        if (!titleMatch) continue;

        insert.run(
          role,
          category,
          titleMatch[1].trim(),
          block.trim(),
          (difficultyMatch?.[1] ?? 'intermediate').toLowerCase(),
          hoursMatch ? parseInt(hoursMatch[1]) : null,
          JSON.stringify(skillsMatch?.[1]?.split(',').map((s: string) => s.trim()) ?? []),
        );
      }
    }
  );
}

export async function PATCH(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const { id, status, isBookmarked } = body;
  const fields: string[] = [];
  const params: unknown[] = [];
  if (status !== undefined) { fields.push('status = ?'); params.push(status); }
  if (isBookmarked !== undefined) { fields.push('is_bookmarked = ?'); params.push(isBookmarked ? 1 : 0); }
  if (fields.length > 0) {
    params.push(id);
    db.prepare(`UPDATE project_suggestions SET ${fields.join(', ')} WHERE id = ?`).run(...params);
  }
  return NextResponse.json({ success: true });
}
