'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { ROLE_CATEGORIES, DIFFICULTY_LABELS } from '@/lib/constants/categories';
import { formatNextReview, isMastered } from '@/lib/spaced-repetition/sm2';
import type { Topic, SRCard, Role } from '@/lib/db/types';
import { BookOpen, ClipboardList, Search, CheckCircle2, Clock } from 'lucide-react';

type TopicWithSR = Topic & { srCard: SRCard | null };

export function TopicsClient({ topics }: { topics: TopicWithSR[] }) {
  const [role, setRole] = useState<Role | 'all'>('all');
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = topics.filter(t => {
    if (role !== 'all' && t.role !== role) return false;
    if (category !== 'all' && t.category !== category) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const categories = role !== 'all'
    ? [{ value: 'all', label: 'All Categories' }, ...ROLE_CATEGORIES[role as Role]]
    : [{ value: 'all', label: 'All Categories' }];

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search topics..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm w-52"
          />
        </div>

        <Tabs value={role} onValueChange={v => { setRole(v as Role | 'all'); setCategory('all'); }}>
          <TabsList className="h-8">
            <TabsTrigger value="all" className="text-xs px-3">All</TabsTrigger>
            <TabsTrigger value="PM" className="text-xs px-3">PM</TabsTrigger>
            <TabsTrigger value="TPM" className="text-xs px-3">TPM</TabsTrigger>
            <TabsTrigger value="SWE" className="text-xs px-3">SWE</TabsTrigger>
          </TabsList>
        </Tabs>

        {role !== 'all' && (
          <div className="flex gap-1.5 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  category === cat.value
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'border-gray-200 text-gray-600 hover:border-gray-400'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        <span className="text-xs text-gray-400 ml-auto">{filtered.length} topics</span>
      </div>

      {/* Topic grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No topics found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(topic => {
            const mastered = topic.srCard ? isMastered(topic.srCard) : false;
            const diffLabel = DIFFICULTY_LABELS[topic.difficulty];
            return (
              <div key={topic.id} className="border rounded-lg p-4 bg-white hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <RoleBadge role={topic.role} size="sm" />
                    {mastered && (
                      <span className="inline-flex items-center gap-0.5 text-xs text-green-600">
                        <CheckCircle2 className="h-3 w-3" /> Mastered
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-medium ${diffLabel.color}`}>{diffLabel.label}</span>
                </div>

                <h3 className="text-sm font-medium text-gray-900 mb-1 leading-snug">{topic.title}</h3>

                {topic.description && (
                  <p className="text-xs text-gray-500 line-clamp-2 mb-2">{topic.description}</p>
                )}

                {topic.srCard && (
                  <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                    <Clock className="h-3 w-3" />
                    <span>{formatNextReview(topic.srCard.nextReviewAt)}</span>
                    <span className="ml-auto">EF {topic.srCard.easeFactor.toFixed(1)}</span>
                  </div>
                )}

                <div className="flex gap-1.5">
                  <Link href={`/topics/${topic.id}/study`} className="flex-1">
                    <Button size="sm" variant="outline" className="w-full h-7 text-xs gap-1">
                      <BookOpen className="h-3 w-3" /> Study
                    </Button>
                  </Link>
                  <Link href={`/quiz?topicId=${topic.id}&role=${topic.role}&category=${topic.category}`} className="flex-1">
                    <Button size="sm" variant="outline" className="w-full h-7 text-xs gap-1">
                      <ClipboardList className="h-3 w-3" /> Quiz
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
