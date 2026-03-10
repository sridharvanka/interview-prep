'use client';

import { useState, useEffect } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { QUALITY_LABELS } from '@/lib/constants/categories';
import { formatNextReview } from '@/lib/spaced-repetition/sm2';
import type { ReviewItem } from '@/lib/db/types';
import { CheckCircle2, BookOpen, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ReviewPage() {
  const [queue, setQueue] = useState<ReviewItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetch('/api/reviews')
      .then(r => r.json())
      .then(data => {
        setQueue(data.dueReviews ?? []);
        setTotal(data.dueReviews?.length ?? 0);
        setLoading(false);
      });
  }, []);

  const item = queue[current];

  async function handleRate(quality: number) {
    if (!item) return;
    setSubmitting(true);
    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topicId: item.topic.id, quality, sessionType: 'review' }),
    });
    setSubmitting(false);

    if (current + 1 >= queue.length) {
      setDone(true);
    } else {
      setCurrent(c => c + 1);
      setRevealed(false);
    }
  }

  if (loading) {
    return (
      <PageShell title="Review Queue">
        <div className="flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      </PageShell>
    );
  }

  if (done || queue.length === 0) {
    return (
      <PageShell title="Review Queue">
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <CheckCircle2 className="h-14 w-14 text-green-400" />
          <h2 className="text-xl font-semibold text-gray-900">All caught up!</h2>
          <p className="text-gray-500 text-sm">
            {total > 0 ? `You completed ${total} review${total !== 1 ? 's' : ''}.` : 'No reviews due right now.'}
          </p>
          <div className="flex gap-3">
            <Link href="/topics">
              <Button variant="outline" className="gap-1.5">
                <BookOpen className="h-4 w-4" /> Browse Topics
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button>Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Review Queue"
      description={`${total - current} remaining`}
    >
      <div className="max-w-xl mx-auto space-y-6">
        {/* Progress */}
        <div className="flex items-center gap-2">
          {queue.slice(0, Math.min(10, queue.length)).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i < current ? 'bg-green-400' : i === current ? 'bg-blue-500' : 'bg-gray-200'
              }`}
            />
          ))}
          {queue.length > 10 && (
            <span className="text-xs text-gray-400">+{queue.length - 10}</span>
          )}
        </div>

        {/* Card */}
        {item && (
          <div className="border rounded-xl p-6 bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <RoleBadge role={item.topic.role} />
              <span className="text-xs text-gray-400">{item.topic.category.replace(/_/g, ' ')}</span>
              {item.isOverdue && (
                <span className="ml-auto text-xs text-red-500 font-medium">
                  {item.daysOverdue}d overdue
                </span>
              )}
            </div>

            <h2 className="text-lg font-semibold text-gray-900 mb-4">{item.topic.title}</h2>

            {item.topic.description && !revealed && (
              <p className="text-sm text-gray-500 mb-4 italic">{item.topic.description}</p>
            )}

            {!revealed ? (
              <Button
                onClick={() => setRevealed(true)}
                className="w-full"
                variant="outline"
              >
                Reveal & Rate
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="text-sm text-gray-600 p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-700 mb-1">Key points to recall:</p>
                  <ul className="text-xs space-y-1 list-disc ml-4">
                    <li>What is this concept and why does it matter?</li>
                    <li>What framework or structure applies here?</li>
                    <li>Can you give a concrete example or walkthrough?</li>
                  </ul>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">How well did you recall this?</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2, 3, 4, 5].map(q => {
                      const info = QUALITY_LABELS[q];
                      return (
                        <button
                          key={q}
                          onClick={() => handleRate(q)}
                          disabled={submitting}
                          className={`
                            flex flex-col items-center py-2 px-1 rounded-lg text-white text-xs font-medium
                            ${info.color} disabled:opacity-50 transition-transform active:scale-95
                          `}
                        >
                          <span className="font-bold text-sm">{q}</span>
                          <span className="text-[10px] leading-tight text-center">{info.label}</span>
                          <span className="text-[9px] opacity-80 text-center leading-tight">{info.description}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href={`/topics/${item.topic.id}/study`} className="flex-1">
                    <Button variant="ghost" size="sm" className="w-full text-xs gap-1">
                      <BookOpen className="h-3 w-3" /> Deep Dive
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
}
