'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { ROLE_LABELS, ROLE_CATEGORIES } from '@/lib/constants/categories';
import type { AnalyticsData, UserSettings, Role } from '@/lib/db/types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Flame, Brain, CheckCircle2, TrendingUp } from 'lucide-react';

interface Props {
  analytics: AnalyticsData;
  settings: UserSettings;
}

export function AnalyticsClient({ analytics, settings }: Props) {
  const roles: Role[] = ['PM', 'TPM', 'SWE', 'FSB'];

  return (
    <div className="space-y-6">
      {/* Streak + top stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Flame className="h-8 w-8 text-orange-500 shrink-0" />
              <div>
                <div className="text-2xl font-bold">{analytics.streak.current}</div>
                <div className="text-xs text-gray-500">Current streak</div>
                <div className="text-xs text-gray-400">Best: {analytics.streak.longest}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {roles.map(role => (
          <Card key={role}>
            <CardContent className="pt-5">
              <div className="flex items-center gap-2 mb-2">
                <RoleBadge role={role} size="sm" />
                <span className="text-xs text-gray-500">retention</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{analytics.retention[role]}%</div>
              <div className="text-xs text-gray-400 mt-0.5">
                {analytics.coverage[role].mastered}/{analytics.coverage[role].total} mastered
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Daily activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Daily Reviews (last 30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.reviewsPerDay.length > 0 ? (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={analytics.reviewsPerDay}>
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-40 flex items-center justify-center text-gray-400 text-sm">
                No review data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Category Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.categoryBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={analytics.categoryBreakdown} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 10 }} domain={[0, 5]} />
                  <YAxis dataKey="category" type="category" tick={{ fontSize: 9 }} width={90} tickFormatter={c => c.replace(/_/g, ' ')} />
                  <Tooltip formatter={(v) => [(v as number).toFixed(2), 'Avg EF']} />
                  <Bar dataKey="avgEF" fill="#8b5cf6" radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-40 flex items-center justify-center text-gray-400 text-sm">
                No data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weak topics */}
      {analytics.weakTopics.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-orange-500" /> Topics Needing Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.weakTopics.map(item => (
                <div key={item.topic.id} className="flex items-center gap-3 text-sm">
                  <RoleBadge role={item.topic.role} size="sm" />
                  <span className="text-gray-800 flex-1">{item.topic.title}</span>
                  <span className="text-gray-400 text-xs">EF {item.srCard.easeFactor.toFixed(2)}</span>
                  <span className="text-gray-400 text-xs">{item.srCard.repetitions} reps</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Coverage by role */}
      <div className="grid grid-cols-3 gap-4">
        {roles.map(role => {
          const cov = analytics.coverage[role];
          return (
            <Card key={role}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <RoleBadge role={role} size="sm" /> Coverage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Total topics</span><span className="font-medium text-gray-900">{cov.total}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Studied</span><span className="font-medium text-gray-900">{cov.studied}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Mastered</span><span className="font-medium text-green-600">{cov.mastered}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
