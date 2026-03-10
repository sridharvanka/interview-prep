import { PageShell } from '@/components/layout/PageShell';
import { getAnalytics } from '@/lib/db/queries/analytics';
import { getSettings } from '@/lib/db/queries/settings';
import { AnalyticsClient } from './AnalyticsClient';

export default function AnalyticsPage() {
  const settings = getSettings();
  const analytics = getAnalytics();
  return (
    <PageShell title="Analytics" description="Track your progress and retention">
      <AnalyticsClient analytics={analytics} settings={settings} />
    </PageShell>
  );
}
