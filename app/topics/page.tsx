import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { getTopics } from '@/lib/db/queries/topics';
import { getDueReviews } from '@/lib/db/queries/reviews';
import { TopicsClient } from './TopicsClient';
import { Plus } from 'lucide-react';

export default function TopicsPage() {
  const { topics } = getTopics({ limit: 200 });
  const dueReviews = getDueReviews({ limit: 200 });

  // Attach SR info to topics
  const dueMap = new Map(dueReviews.map(r => [r.topic.id, r.srCard]));

  const topicsWithSR = topics.map(t => ({
    ...t,
    srCard: dueMap.get(t.id) ?? null,
  }));

  return (
    <PageShell
      title="Topics"
      description="All interview topics organized by role and category"
      actions={
        <Link href="/topics/new">
          <Button size="sm" className="gap-1.5">
            <Plus className="h-4 w-4" /> Add Topic
          </Button>
        </Link>
      }
    >
      <TopicsClient topics={topicsWithSR} />
    </PageShell>
  );
}
