import { PageShell } from '@/components/layout/PageShell';
import { getDueReviews, getUpcomingReviewCounts } from '@/lib/db/queries/reviews';
import { getAnalytics } from '@/lib/db/queries/analytics';
import { getSettings } from '@/lib/db/queries/settings';
import { getTopics } from '@/lib/db/queries/topics';
import { DashboardClient } from './DashboardClient';

export default function DashboardPage() {
  const settings = getSettings();
  const dueReviews = getDueReviews({ limit: 50 });
  const upcoming = getUpcomingReviewCounts(7);
  const analytics = getAnalytics();
  const { total: totalTopics } = getTopics({ limit: 1 });

  return (
    <PageShell
      title="Dashboard"
      description={`Good ${getGreeting()}! Let's prep.`}
    >
      <DashboardClient
        dueReviews={dueReviews}
        upcoming={upcoming}
        analytics={analytics}
        settings={settings}
        totalTopics={totalTopics}
      />
    </PageShell>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
