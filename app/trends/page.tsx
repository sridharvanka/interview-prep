'use client';

import { useState, useEffect } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { ROLE_LABELS } from '@/lib/constants/categories';
import type { Role } from '@/lib/db/types';
import { Loader2, TrendingUp, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TrendReport {
  id: number;
  role: Role | 'all';
  topic_area: string;
  content: string;
  generated_at: string;
}

export default function TrendsPage() {
  const [reports, setReports] = useState<TrendReport[]>([]);
  const [role, setRole] = useState<Role | 'all'>('PM');
  const [topicArea, setTopicArea] = useState('');
  const [generating, setGenerating] = useState(false);
  const [streamContent, setStreamContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/trends?role=' + role)
      .then(r => r.json())
      .then(data => { setReports(data.reports ?? []); setLoading(false); });
  }, [role]);

  async function generate(forceRefresh = false) {
    setGenerating(true);
    setStreamContent('');
    const res = await fetch('/api/trends', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, topicArea: topicArea || null, forceRefresh }),
    });
    if (!res.body) { setGenerating(false); return; }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let full = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      full += decoder.decode(value, { stream: true });
      setStreamContent(full);
    }
    const data = await fetch('/api/trends?role=' + role).then(r => r.json());
    setReports(data.reports ?? []);
    setStreamContent('');
    setGenerating(false);
  }

  return (
    <PageShell title="Latest Trends" description="Stay current with industry developments">
      <div className="space-y-5">
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={role} onValueChange={v => { if (v) setRole(v as Role | 'all'); }}>
            <SelectTrigger className="w-32 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              {(Object.entries(ROLE_LABELS) as [Role, string][]).map(([value, label]) => (
                <SelectItem key={value} value={value}>{value} – {label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            placeholder="Focus area (optional)"
            value={topicArea}
            onChange={e => setTopicArea(e.target.value)}
            className="h-8 text-sm w-52"
          />

          <Button onClick={() => generate(false)} disabled={generating} size="sm" className="gap-1.5 ml-auto">
            {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <TrendingUp className="h-3.5 w-3.5" />}
            Research Trends
          </Button>
        </div>

        {/* Streaming */}
        {streamContent && (
          <div className="border rounded-lg p-5 bg-white">
            <MarkdownRenderer content={streamContent} />
          </div>
        )}

        {/* Saved reports */}
        {reports.length === 0 && !generating ? (
          <div className="text-center py-12 text-gray-400">
            <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No trend reports yet. Click "Research Trends" to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map(r => (
              <div key={r.id} className="border rounded-xl p-5 bg-white">
                <div className="flex items-center gap-2 mb-3">
                  {r.role !== 'all' && <RoleBadge role={r.role as Role} size="sm" />}
                  <h3 className="text-sm font-semibold text-gray-900">{r.topic_area}</h3>
                  <span className="ml-auto text-xs text-gray-400">
                    {new Date(r.generated_at).toLocaleDateString()}
                  </span>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => generate(true)}>
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
                <MarkdownRenderer content={r.content} />
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
