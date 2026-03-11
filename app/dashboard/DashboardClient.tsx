'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { formatNextReview, isMastered } from '@/lib/spaced-repetition/sm2';
import { ROLE_LABELS } from '@/lib/constants/categories';
import type { ReviewItem, AnalyticsData, UserSettings } from '@/lib/db/types';
import { Brain, Flame, BookOpen, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';

interface Props {
  dueReviews: ReviewItem[];
  upcoming: { date: string; count: number }[];
  analytics: AnalyticsData;
  settings: UserSettings;
  totalTopics: number;
}

export function DashboardClient({ dueReviews, upcoming, analytics, settings, totalTopics }: Props) {
  const dueNow = dueReviews.filter(r => {
    const next = new Date(r.srCard.nextReviewAt);
    return next <= new Date();
  });

  const roles = ['PM', 'TPM', 'SWE', 'FSB'] as const;

  return (
    <div className="space-y-6">
      {/* Quick stats row */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Brain className="h-8 w-8 text-blue-500 shrink-0" />
              <div>
                <div className="text-2xl font-bold text-gray-900">{dueNow.length}</div>
                <div className="text-xs text-gray-500">Due now</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Flame className="h-8 w-8 text-orange-500 shrink-0" />
              <div>
                <div className="text-2xl font-bold text-gray-900">{analytics.streak.current}</div>
                <div className="text-xs text-gray-500">Day streak</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-green-500 shrink-0" />
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {Object.values(analytics.coverage).reduce((s, c) => s + c.mastered, 0)}
                </div>
                <div className="text-xs text-gray-500">Topics mastered</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-purple-500 shrink-0" />
              <div>
                <div className="text-2xl font-bold text-gray-900">{totalTopics}</div>
                <div className="text-xs text-gray-500">Total topics</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Due Reviews */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Due for Review</h2>
            {dueNow.length > 0 && (
              <Link href="/review">
                <Button size="sm" className="gap-1">
                  Start {dueNow.length} reviews <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>

          {dueNow.length === 0 ? (
            <Card>
              <CardContent className="pt-6 pb-6 text-center text-gray-500">
                <CheckCircle2 className="h-8 w-8 text-green-400 mx-auto mb-2" />
                <p className="text-sm font-medium">All caught up!</p>
                <p className="text-xs mt-1">
                  {dueReviews.length > 0
                    ? `Next: ${formatNextReview(dueReviews[0].srCard.nextReviewAt)}`
                    : 'Start studying some topics'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {dueNow.slice(0, 8).map(item => (
                <Link key={item.topic.id} href={`/topics/${item.topic.id}`} className="block">
                  <div className="flex items-center gap-3 p-3 rounded-lg border bg-white hover:bg-gray-50 transition-colors">
                    <RoleBadge role={item.topic.role} size="sm" />
                    <span className="text-sm font-medium text-gray-800 flex-1 truncate">{item.topic.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.isOverdue && (
                        <Badge variant="destructive" className="text-xs py-0">
                          {item.daysOverdue}d overdue
                        </Badge>
                      )}
                      <span className="text-xs text-gray-400">EF {item.srCard.easeFactor.toFixed(1)}</span>
                    </div>
                  </div>
                </Link>
              ))}
              {dueNow.length > 8 && (
                <p className="text-xs text-gray-400 text-center">+{dueNow.length - 8} more</p>
              )}
            </div>
          )}
        </div>

        {/* Coverage by role */}
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-900">Coverage</h2>
          <div className="space-y-3">
            {roles.map(role => {
              const cov = analytics.coverage[role];
              const pct = cov.total > 0 ? Math.round((cov.studied / cov.total) * 100) : 0;
              return (
                <Card key={role}>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <RoleBadge role={role} />
                      <span className="text-xs text-gray-500">{pct}% studied</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                    <div className="flex justify-between mt-1.5 text-xs text-gray-400">
                      <span>{cov.mastered} mastered</span>
                      <span>{cov.studied}/{cov.total} topics</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Weak topics */}
          {analytics.weakTopics.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Needs Work</h3>
              <div className="space-y-1.5">
                {analytics.weakTopics.slice(0, 3).map(item => (
                  <Link key={item.topic.id} href={`/topics/${item.topic.id}/study`} className="block">
                    <div className="flex items-center gap-2 text-xs p-2 rounded-md border hover:bg-gray-50">
                      <TrendingUp className="h-3 w-3 text-orange-400" />
                      <span className="truncate text-gray-700">{item.topic.title}</span>
                      <span className="ml-auto text-gray-400">EF {item.srCard.easeFactor.toFixed(1)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
