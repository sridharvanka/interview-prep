'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { QUALITY_LABELS } from '@/lib/constants/categories';
import { Loader2, RefreshCw, BookOpen, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function StudyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadContent(forceRegenerate = false) {
    setLoading(true);
    setContent('');
    try {
      const res = await fetch(`/api/topics/${id}/study-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceRegenerate }),
      });
      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setContent(prev => prev + decoder.decode(value, { stream: true }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadContent(); }, [id]);

  async function handleRate(quality: number) {
    setSubmitting(true);
    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topicId: id, quality, sessionType: 'study' }),
    });
    setRating(quality);
    setSubmitting(false);
    setTimeout(() => router.push('/dashboard'), 800);
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Toolbar */}
      <div className="border-b bg-white px-6 py-3 flex items-center gap-3">
        <Link href={`/topics/${id}`}>
          <Button variant="ghost" size="sm" className="gap-1.5 text-gray-500 h-7">
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Button>
        </Link>
        <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <BookOpen className="h-4 w-4 text-blue-500" /> Study Mode
        </span>
        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadContent(true)}
            disabled={loading}
            className="gap-1.5 h-7 text-xs"
          >
            <RefreshCw className="h-3 w-3" /> Regenerate
          </Button>
          <Link href={`/quiz?topicId=${id}`}>
            <Button size="sm" className="h-7 text-xs">Take a Quiz</Button>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-6 max-w-3xl mx-auto w-full">
        {loading && content.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p className="text-sm">Claude is generating your study guide...</p>
          </div>
        ) : (
          <MarkdownRenderer content={content} />
        )}

        {/* Rating section */}
        {!loading && content.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <p className="text-sm font-medium text-gray-700 mb-3">
              How well did you know this before reading?
            </p>
            <div className="flex gap-2 flex-wrap">
              {[0, 1, 2, 3, 4, 5].map(q => {
                const info = QUALITY_LABELS[q];
                return (
                  <button
                    key={q}
                    onClick={() => handleRate(q)}
                    disabled={submitting || rating !== null}
                    className={`
                      flex flex-col items-center px-3 py-2 rounded-lg text-white text-xs font-medium
                      transition-all min-w-[70px] ${info.color}
                      ${rating === q ? 'ring-2 ring-offset-1 ring-gray-400 scale-105' : ''}
                      disabled:opacity-50
                    `}
                  >
                    <span className="font-bold">{q}</span>
                    <span>{info.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              This schedules your next review using spaced repetition.
            </p>
            {rating !== null && (
              <p className="text-sm text-green-600 mt-2 font-medium">
                Rated! Redirecting to dashboard...
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
