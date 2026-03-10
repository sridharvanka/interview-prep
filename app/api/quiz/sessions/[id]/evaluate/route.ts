import { NextRequest, NextResponse } from 'next/server';
import { getQuizSession, getQuizQuestions, saveQuizAnswer, saveQuizEvaluation } from '@/lib/db/queries/quizzes';
import { createStreamingResponse } from '@/lib/claude/streaming';
import { buildQuizEvaluationPrompt } from '@/lib/claude/prompts/quiz';
import { ROLE_CONTEXTS, SHARED_CONTEXT } from '@/lib/claude/client';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sessionId = parseInt(id);
  const body = await req.json();
  const { questionId, userAnswer } = body;

  if (!questionId || !userAnswer) {
    return NextResponse.json({ error: 'questionId and userAnswer required' }, { status: 400 });
  }

  const session = getQuizSession(sessionId);
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  // Save the answer first
  saveQuizAnswer(parseInt(questionId), userAnswer);

  const questions = getQuizQuestions(sessionId);
  const question = questions.find(q => q.id === parseInt(questionId));
  if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 });

  const prompt = buildQuizEvaluationPrompt({
    role: session.role,
    category: session.category ?? 'general',
    questionText: question.questionText,
    userAnswer,
  });

  return createStreamingResponse(
    [{ role: 'user', content: prompt }],
    `${ROLE_CONTEXTS[session.role]}\n\n${SHARED_CONTEXT}`,
    1500,
    async (fullText) => {
      // Parse score from "## Score: X/10"
      const scoreMatch = fullText.match(/##\s*Score:\s*(\d+)/i);
      const score = scoreMatch ? parseInt(scoreMatch[1]) : 5;
      saveQuizEvaluation(parseInt(questionId), score, fullText);
    }
  );
}
