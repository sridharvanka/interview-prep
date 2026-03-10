import { NextRequest, NextResponse } from 'next/server';
import { getQuizSession, getQuizQuestions, insertQuizQuestion } from '@/lib/db/queries/quizzes';
import { getTopicById } from '@/lib/db/queries/topics';
import { createStreamingResponse } from '@/lib/claude/streaming';
import { buildQuizQuestionPrompt } from '@/lib/claude/prompts/quiz';
import { ROLE_CONTEXTS, SHARED_CONTEXT } from '@/lib/claude/client';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sessionId = parseInt(id);

  const session = getQuizSession(sessionId);
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (session.status !== 'active') return NextResponse.json({ error: 'Session not active' }, { status: 400 });

  const existingQuestions = getQuizQuestions(sessionId);
  const previousTexts = existingQuestions.map(q => q.questionText.slice(0, 80));
  const questionOrder = existingQuestions.length + 1;

  const topicTitle = session.topicId ? getTopicById(session.topicId)?.title : undefined;

  const prompt = buildQuizQuestionPrompt({
    role: session.role,
    category: session.category ?? 'general',
    topicTitle,
    previousQuestions: previousTexts,
    questionNumber: questionOrder,
    totalQuestions: session.totalQuestions,
  });

  let questionText = '';

  return createStreamingResponse(
    [{ role: 'user', content: prompt }],
    `${ROLE_CONTEXTS[session.role]}\n\n${SHARED_CONTEXT}`,
    400,
    async (fullText) => {
      questionText = fullText.trim();
      insertQuizQuestion({
        sessionId,
        topicId: session.topicId ?? undefined,
        questionText,
        questionType: 'open_ended',
        questionOrder,
      });
    }
  );
}
