'use client';

import { useState, useEffect } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type { UserSettings } from '@/lib/db/types';
import { Loader2, Save } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setSettings);
  }, []);

  async function save() {
    if (!settings) return;
    setSaving(true);
    await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function update<K extends keyof UserSettings>(key: K, value: UserSettings[K]) {
    setSettings(s => s ? { ...s, [key]: value } : s);
  }

  if (!settings) {
    return (
      <PageShell title="Settings">
        <div className="flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      </PageShell>
    );
  }

  const totalWeight = settings.weightPm + settings.weightTpm + settings.weightSwe;

  return (
    <PageShell title="Settings" description="Customize your interview prep system">
      <div className="max-w-xl space-y-6">

        {/* Role Focus */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Role Weights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-gray-500">
              Set how much focus to put on each role (total: {totalWeight}% — should sum to 100).
              Higher weight = more reviews and content surfaced for that role.
            </p>

            {[
              { label: 'Product Manager (PM)', key: 'weightPm' as const, value: settings.weightPm },
              { label: 'Technical Program Manager (TPM)', key: 'weightTpm' as const, value: settings.weightTpm },
              { label: 'Software Engineer (SWE)', key: 'weightSwe' as const, value: settings.weightSwe },
            ].map(({ label, key, value }) => (
              <div key={key}>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm text-gray-700">{label}</label>
                  <span className="text-sm font-medium text-gray-900">{value}%</span>
                </div>
                <input
                  type="range"
                  min={0} max={100} step={5}
                  value={value}
                  onChange={e => update(key, parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            ))}

            {totalWeight !== 100 && (
              <p className="text-xs text-orange-500">Weights should sum to 100 (currently {totalWeight})</p>
            )}
          </CardContent>
        </Card>

        {/* Daily Targets */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Daily Targets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Reviews per day</label>
              <Select
                value={String(settings.dailyReviewTarget)}
                onValueChange={v => { if (v) update('dailyReviewTarget', parseInt(v)); }}
              >
                <SelectTrigger className="w-24 h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5, 10, 15, 20, 30, 50].map(n => (
                    <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">New topics per day</label>
              <Select
                value={String(settings.dailyNewTopics)}
                onValueChange={v => { if (v) update('dailyNewTopics', parseInt(v)); }}
              >
                <SelectTrigger className="w-24 h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 5, 8, 10].map(n => (
                    <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* SM-2 Mode */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Spaced Repetition Intensity</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={settings.sm2Mode} onValueChange={v => { if (v) update('sm2Mode', v as UserSettings['sm2Mode']); }}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gentle">Gentle — shorter intervals, more frequent review</SelectItem>
                <SelectItem value="normal">Normal — standard SM-2 schedule</SelectItem>
                <SelectItem value="aggressive">Aggressive — longer intervals, faster progression</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-400 mt-2">
              {settings.sm2Mode === 'gentle' && 'Intervals are 30% shorter. Good for building initial familiarity.'}
              {settings.sm2Mode === 'normal' && 'Standard SM-2 algorithm. Balanced for most learners.'}
              {settings.sm2Mode === 'aggressive' && 'Intervals are 40% longer. For confident learners who want to move fast.'}
            </p>
          </CardContent>
        </Card>

        {/* Per-role caps */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Daily Review Caps by Role</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-gray-500">Set a max number of reviews per day for each role (0 = no cap).</p>
            {[
              { label: 'PM cap', key: 'dailyCapPm' as const, value: settings.dailyCapPm },
              { label: 'TPM cap', key: 'dailyCapTpm' as const, value: settings.dailyCapTpm },
              { label: 'SWE cap', key: 'dailyCapSwe' as const, value: settings.dailyCapSwe },
            ].map(({ label, key, value }) => (
              <div key={key} className="flex items-center justify-between">
                <label className="text-sm text-gray-700">{label}</label>
                <Select value={String(value)} onValueChange={v => { if (v) update(key, parseInt(v)); }}>
                  <SelectTrigger className="w-28 h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No cap</SelectItem>
                    {[5, 10, 15, 20, 30].map(n => (
                      <SelectItem key={n} value={String(n)}>{n}/day</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </CardContent>
        </Card>

        <Button onClick={save} disabled={saving} className="w-full gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saved ? 'Saved!' : 'Save Settings'}
        </Button>
      </div>
    </PageShell>
  );
}
