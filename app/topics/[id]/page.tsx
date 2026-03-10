import { notFound } from 'next/navigation';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { getTopicById } from '@/lib/db/queries/topics';
import { getSRCard, getReviewHistory } from '@/lib/db/queries/reviews';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { DIFFICULTY_LABELS, ROLE_CATEGORIES } from '@/lib/constants/categories';
import { formatNextReview, isMastered } from '@/lib/spaced-repetition/sm2';
import { BookOpen, ClipboardList, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default async function TopicDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = getTopicById(parseInt(id));
  if (!topic) notFound();

  const srCard = getSRCard(topic.id);
  const history = getReviewHistory(topic.id);
  const mastered = srCard ? isMastered(srCard) : false;
  const categoryLabel = ROLE_CATEGORIES[topic.role].find(c => c.value === topic.category)?.label ?? topic.category;

  return (
    <PageShell
      title={topic.title}
      actions={
        <div className="flex gap-2">
          <Link href={`/topics/${topic.id}/study`}>
            <Button size="sm" className="gap-1.5">
              <BookOpen className="h-4 w-4" /> Study
            </Button>
          </Link>
          <Link href={`/quiz?topicId=${topic.id}&role=${topic.role}&category=${topic.category}`}>
            <Button size="sm" variant="outline" className="gap-1.5">
              <ClipboardList className="h-4 w-4" /> Quiz
            </Button>
          </Link>
        </div>
      }
    >
      <div className="max-w-2xl space-y-6">
        {/* Meta */}
        <div className="flex items-center gap-3 flex-wrap">
          <RoleBadge role={topic.role} />
          <span className="text-sm text-gray-500">{categoryLabel}</span>
          <span className={`text-sm font-medium ${DIFFICULTY_LABELS[topic.difficulty].color}`}>
            {DIFFICULTY_LABELS[topic.difficulty].label}
          </span>
          {mastered && (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" /> Mastered
            </span>
          )}
        </div>

        {topic.description && (
          <p className="text-sm text-gray-600">{topic.description}</p>
        )}

        {topic.tags.length > 0 && (
          <div className="flex gap-1.5 flex-wrap">
            {topic.tags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
            ))}
          </div>
        )}

        {/* SM-2 State */}
        {srCard && (
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Spaced Repetition State</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-gray-500">Next Review</div>
                <div className="text-sm font-medium flex items-center gap-1 mt-0.5">
                  <Clock className="h-3.5 w-3.5 text-gray-400" />
                  {formatNextReview(srCard.nextReviewAt)}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Ease Factor</div>
                <div className="text-sm font-medium mt-0.5">{srCard.easeFactor.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Reviews</div>
                <div className="text-sm font-medium mt-0.5">{srCard.totalReviews} total</div>
              </div>
            </div>
          </div>
        )}

        {/* Review History */}
        {history.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Review History</h3>
            <div className="space-y-1.5">
              {history.slice(0, 10).map(log => (
                <div key={log.id} className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{new Date(log.reviewedAt).toLocaleDateString()}</span>
                  <span className={`font-medium ${log.quality >= 3 ? 'text-green-600' : 'text-red-500'}`}>
                    Quality {log.quality}/5
                  </span>
                  <span>→ {log.intervalAfter}d interval</span>
                  <span className="ml-auto">EF {log.easeFactorAfter.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
