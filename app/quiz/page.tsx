'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ROLE_CATEGORIES, ROLE_LABELS } from '@/lib/constants/categories';
import type { Role } from '@/lib/db/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardList, Loader2 } from 'lucide-react';

function QuizLauncherInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<Role>((searchParams.get('role') as Role) ?? 'PM');
  const [category, setCategory] = useState(searchParams.get('category') ?? 'all');
  const [questions, setQuestions] = useState('5');
  const [loading, setLoading] = useState(false);

  const categories = ROLE_CATEGORIES[role];

  async function start() {
    setLoading(true);
    const res = await fetch('/api/quiz/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role,
        category: category === 'all' ? null : category,
        topicId: searchParams.get('topicId') ? parseInt(searchParams.get('topicId')!) : undefined,
        totalQuestions: parseInt(questions),
      }),
    });
    const { session } = await res.json();
    router.push(`/quiz/${session.id}`);
  }

  return (
    <div className="max-w-md">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-500" />
            Configure your quiz session
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Role</label>
            <Select value={role} onValueChange={v => { if (v) { setRole(v as Role); setCategory('all'); } }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(ROLE_LABELS) as [import('@/lib/db/types').Role, string][]).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Category</label>
            <Select value={category} onValueChange={(v) => setCategory(v ?? 'all')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mixed (all categories)</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Number of questions</label>
            <Select value={questions} onValueChange={v => { if (v) setQuestions(v); }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3 questions (~10 min)</SelectItem>
                <SelectItem value="5">5 questions (~20 min)</SelectItem>
                <SelectItem value="8">8 questions (~30 min)</SelectItem>
                <SelectItem value="10">10 questions (~40 min)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={start} disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
            Start Quiz
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function QuizPage() {
  return (
    <PageShell title="Quiz" description="Test your knowledge with AI-generated questions">
      <Suspense>
        <QuizLauncherInner />
      </Suspense>
    </PageShell>
  );
}
