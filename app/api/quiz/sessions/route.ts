import { NextRequest, NextResponse } from 'next/server';
import { createQuizSession, getRecentQuizSessions } from '@/lib/db/queries/quizzes';
import type { Role } from '@/lib/db/types';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const role = searchParams.get('role') as Role | null;
  const sessions = getRecentQuizSessions(role ?? undefined, 10);
  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const session = createQuizSession({
    role: body.role as Role,
    category: body.category,
    topicId: body.topicId,
    totalQuestions: body.totalQuestions ?? 5,
  });
  return NextResponse.json({ session }, { status: 201 });
}
