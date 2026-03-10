import { PageShell } from '@/components/layout/PageShell';
import { getUpcomingReviewCounts } from '@/lib/db/queries/reviews';
import { getDueReviews } from '@/lib/db/queries/reviews';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { formatNextReview } from '@/lib/spaced-repetition/sm2';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CalendarPage() {
  const upcoming = getUpcomingReviewCounts(30);
  const dueReviews = getDueReviews({ limit: 200 });

  // Group by date
  const byDate = new Map<string, typeof dueReviews>();
  for (const item of dueReviews) {
    const date = item.srCard.nextReviewAt.split('T')[0];
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date)!.push(item);
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <PageShell title="Calendar" description="Upcoming review schedule">
      <div className="space-y-6 max-w-2xl">
        {/* Heatmap strip */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Next 30 days</h3>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 30 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() + i);
              const dateStr = d.toISOString().split('T')[0];
              const count = upcoming.find(u => u.date === dateStr)?.count ?? 0;
              const isToday = dateStr === today;
              return (
                <div
                  key={dateStr}
                  title={`${dateStr}: ${count} reviews`}
                  className={`
                    w-9 h-9 rounded-md flex flex-col items-center justify-center text-xs border
                    ${isToday ? 'border-blue-500 border-2' : 'border-gray-200'}
                    ${count === 0 ? 'bg-gray-50 text-gray-300' :
                      count < 5 ? 'bg-blue-50 text-blue-600' :
                      count < 15 ? 'bg-blue-200 text-blue-800' :
                      'bg-blue-500 text-white'}
                  `}
                >
                  <span className="font-medium leading-none">{d.getDate()}</span>
                  {count > 0 && <span className="leading-none opacity-80">{count}</span>}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
            <div className="w-3 h-3 rounded bg-gray-100 border" /> 0
            <div className="w-3 h-3 rounded bg-blue-100 border" /> 1-4
            <div className="w-3 h-3 rounded bg-blue-300 border" /> 5-14
            <div className="w-3 h-3 rounded bg-blue-500" /> 15+
          </div>
        </div>

        {/* Upcoming list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-700">Due reviews by day</h3>
            {byDate.get(today)?.length ? (
              <Link href="/review">
                <Button size="sm">Start Today's Reviews</Button>
              </Link>
            ) : null}
          </div>

          <div className="space-y-4">
            {Array.from(byDate.entries()).slice(0, 14).map(([date, items]) => (
              <div key={date}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-xs font-semibold ${date === today ? 'text-blue-600' : 'text-gray-500'}`}>
                    {date === today ? 'Today' : new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </span>
                  <span className="text-xs text-gray-400">{items.length} review{items.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="space-y-1 ml-2">
                  {items.slice(0, 5).map(item => (
                    <Link key={item.topic.id} href={`/topics/${item.topic.id}`} className="block">
                      <div className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-900 py-0.5">
                        <RoleBadge role={item.topic.role} size="sm" />
                        <span className="truncate">{item.topic.title}</span>
                      </div>
                    </Link>
                  ))}
                  {items.length > 5 && (
                    <p className="text-xs text-gray-400 ml-1">+{items.length - 5} more</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
