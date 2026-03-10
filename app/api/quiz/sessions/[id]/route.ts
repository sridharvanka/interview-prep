import { NextRequest, NextResponse } from 'next/server';
import { getQuizSession, getQuizQuestions, updateSessionStatus } from '@/lib/db/queries/quizzes';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = getQuizSession(parseInt(id));
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const questions = getQuizQuestions(session.id);
  return NextResponse.json({ session, questions });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  if (body.status === 'abandoned') {
    updateSessionStatus(parseInt(id), 'abandoned');
  }
  const session = getQuizSession(parseInt(id));
  return NextResponse.json({ session });
}
