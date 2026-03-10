'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { PageShell } from '@/components/layout/PageShell';
import type { QuizSession, QuizQuestion } from '@/lib/db/types';
import { Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

type Phase = 'loading-q' | 'answering' | 'evaluating' | 'evaluated' | 'complete';

export default function QuizSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();

  const [session, setSession] = useState<QuizSession | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [questionText, setQuestionText] = useState('');
  const [currentQuestionId, setCurrentQuestionId] = useState<number | null>(null);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState('');
  const [phase, setPhase] = useState<Phase>('loading-q');

  useEffect(() => {
    // Load session and fire first question
    fetch(`/api/quiz/sessions/${sessionId}`)
      .then(r => r.json())
      .then(data => {
        setSession(data.session);
        setQuestions(data.questions);
        if (data.session.status === 'completed') {
          setPhase('complete');
        } else if (data.questions.length < data.session.totalQuestions) {
          loadNextQuestion(data.questions);
        }
      });
  }, [sessionId]);

  async function loadNextQuestion(existingQs?: QuizQuestion[]) {
    setPhase('loading-q');
    setQuestionText('');
    setAnswer('');
    setEvaluation('');

    const res = await fetch(`/api/quiz/sessions/${sessionId}/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        previousQuestions: (existingQs ?? questions).map(q => q.questionText),
      }),
    });

    if (!res.body) return;
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      fullText += decoder.decode(value, { stream: true });
      setQuestionText(fullText);
    }

    // Reload session to get the new question ID
    const sessionData = await fetch(`/api/quiz/sessions/${sessionId}`).then(r => r.json());
    setSession(sessionData.session);
    setQuestions(sessionData.questions);
    const latestQ = sessionData.questions[sessionData.questions.length - 1];
    if (latestQ) setCurrentQuestionId(latestQ.id);

    setPhase('answering');
  }

  async function submitAnswer() {
    if (!currentQuestionId || !answer.trim()) return;
    setPhase('evaluating');

    const res = await fetch(`/api/quiz/sessions/${sessionId}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: currentQuestionId, userAnswer: answer }),
    });

    if (!res.body) return;
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      fullText += decoder.decode(value, { stream: true });
      setEvaluation(fullText);
    }

    // Reload session
    const sessionData = await fetch(`/api/quiz/sessions/${sessionId}`).then(r => r.json());
    setSession(sessionData.session);
    setQuestions(sessionData.questions);

    if (sessionData.session.status === 'completed') {
      setPhase('complete');
    } else {
      setPhase('evaluated');
    }
  }

  const currentQ = session?.questionsDone ?? 0;
  const totalQ = session?.totalQuestions ?? 5;
  const score = session ? Math.round((session.totalScore / Math.max(session.maxScore, 1)) * 100) : 0;

  if (phase === 'complete' && session) {
    return (
      <PageShell title="Quiz Complete!">
        <div className="max-w-xl space-y-6">
          <div className="border rounded-xl p-8 text-center bg-white shadow-sm">
            <CheckCircle2 className="h-12 w-12 text-green-400 mx-auto mb-3" />
            <div className="text-4xl font-bold text-gray-900 mb-1">
              {session.totalScore}/{session.maxScore}
            </div>
            <div className="text-lg text-gray-500 mb-4">{score}%</div>
            <div className="text-sm text-gray-600">
              {score >= 80 ? 'Excellent work! Strong grasp of the material.' :
               score >= 60 ? 'Good effort. Review the areas you missed.' :
               'Needs more study. Revisit the weak areas below.'}
            </div>
          </div>

          {/* Per-question breakdown */}
          <div className="space-y-3">
            {questions.filter(q => q.score !== null).map((q, i) => (
              <div key={q.id} className="border rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Q{i + 1}</span>
                  <span className={`text-sm font-bold ${(q.score ?? 0) >= 7 ? 'text-green-600' : (q.score ?? 0) >= 5 ? 'text-yellow-600' : 'text-red-500'}`}>
                    {q.score}/10
                  </span>
                </div>
                <p className="text-xs text-gray-600 line-clamp-2">{q.questionText}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Link href="/quiz" className="flex-1">
              <Button variant="outline" className="w-full">Another Quiz</Button>
            </Link>
            <Link href="/dashboard" className="flex-1">
              <Button className="w-full">Dashboard</Button>
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      title={`Quiz — Q${currentQ + (phase === 'answering' || phase === 'evaluated' || phase === 'evaluating' ? 1 : 1)} of ${totalQ}`}
      description={session ? `${session.role}${session.category ? ` · ${session.category}` : ''}` : ''}
    >
      <div className="max-w-xl space-y-5">
        {/* Progress bar */}
        <div className="flex gap-1">
          {Array.from({ length: totalQ }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i < currentQ ? 'bg-green-400' :
                i === currentQ && phase !== 'loading-q' ? 'bg-blue-500' :
                'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Question */}
        {(phase === 'loading-q' || phase === 'answering' || phase === 'evaluating' || phase === 'evaluated') && (
          <div className="border rounded-xl p-5 bg-white shadow-sm">
            {phase === 'loading-q' && !questionText ? (
              <div className="flex items-center gap-2 text-gray-400 py-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Generating question...</span>
              </div>
            ) : (
              <p className="text-sm font-medium text-gray-900 leading-relaxed">{questionText}</p>
            )}
          </div>
        )}

        {/* Answer area */}
        {phase === 'answering' && (
          <div className="space-y-3">
            <Textarea
              placeholder="Type your answer here... Be thorough — think like you're in the interview."
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              rows={8}
              className="resize-none text-sm"
            />
            <Button
              onClick={submitAnswer}
              disabled={!answer.trim()}
              className="w-full gap-2"
            >
              Submit Answer <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Evaluating */}
        {phase === 'evaluating' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Claude is evaluating your answer...
            </div>
            {evaluation && (
              <div className="border rounded-lg p-4 bg-white">
                <MarkdownRenderer content={evaluation} />
              </div>
            )}
          </div>
        )}

        {/* Evaluation done */}
        {phase === 'evaluated' && evaluation && (
          <div className="space-y-3">
            <div className="border rounded-lg p-4 bg-white">
              <MarkdownRenderer content={evaluation} />
            </div>
            <Button onClick={() => loadNextQuestion()} className="w-full gap-2">
              Next Question <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </PageShell>
  );
}
