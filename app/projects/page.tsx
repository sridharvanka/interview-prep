'use client';

import { useState, useEffect } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { ROLE_CATEGORIES, ROLE_LABELS } from '@/lib/constants/categories';
import type { Role } from '@/lib/db/types';
import { Loader2, Sparkles, Bookmark, BookmarkCheck, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Project {
  id: number;
  role: Role;
  category: string;
  title: string;
  description: string;
  difficulty: string;
  estimated_hours: number | null;
  status: string;
  is_bookmarked: number;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [role, setRole] = useState<Role>('PM');
  const [category, setCategory] = useState('product_sense');
  const [generating, setGenerating] = useState(false);
  const [streamContent, setStreamContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects?role=' + role)
      .then(r => r.json())
      .then(data => { setProjects(data.projects ?? []); setLoading(false); });
  }, [role]);

  async function generate() {
    setGenerating(true);
    setStreamContent('');
    const existingTitles = projects.filter(p => p.role === role && p.category === category).map(p => p.title);

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, category, existingTitles }),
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

    // Reload projects
    const data = await fetch('/api/projects?role=' + role).then(r => r.json());
    setProjects(data.projects ?? []);
    setStreamContent('');
    setGenerating(false);
  }

  async function toggleBookmark(id: number, current: boolean) {
    await fetch('/api/projects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isBookmarked: !current }),
    });
    setProjects(ps => ps.map(p => p.id === id ? { ...p, is_bookmarked: current ? 0 : 1 } : p));
  }

  async function updateStatus(id: number, status: string) {
    await fetch('/api/projects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setProjects(ps => ps.map(p => p.id === id ? { ...p, status } : p));
  }

  const filtered = projects.filter(p => p.role === role);

  return (
    <PageShell title="Projects" description="Hands-on projects to apply your skills">
      <div className="space-y-5">
        {/* Controls */}
        <div className="flex items-center gap-3">
          <Select value={role} onValueChange={v => { if (v) { setRole(v as Role); setCategory(ROLE_CATEGORIES[v as Role][0].value); } }}>
            <SelectTrigger className="w-40 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.entries(ROLE_LABELS) as [Role, string][]).map(([value, label]) => (
                <SelectItem key={value} value={value}>{value} – {label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={category} onValueChange={(v) => setCategory(v ?? '')}>
            <SelectTrigger className="w-48 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLE_CATEGORIES[role].map(cat => (
                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={generate} disabled={generating} size="sm" className="gap-1.5 ml-auto">
            {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Suggest Projects
          </Button>
        </div>

        {/* Streaming content */}
        {streamContent && (
          <div className="border rounded-lg p-4 bg-white">
            <MarkdownRenderer content={streamContent} />
          </div>
        )}

        {/* Project cards */}
        {filtered.length === 0 && !generating ? (
          <div className="text-center py-12 text-gray-400">
            <Sparkles className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No projects yet. Click "Suggest Projects" to get AI-generated ideas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map(p => (
              <div key={p.id} className="border rounded-xl p-5 bg-white hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <RoleBadge role={p.role} size="sm" />
                    <Badge variant="outline" className="text-xs capitalize">{p.difficulty}</Badge>
                    {p.estimated_hours && (
                      <span className="text-xs text-gray-400">{p.estimated_hours}h</span>
                    )}
                  </div>
                  <button onClick={() => toggleBookmark(p.id, Boolean(p.is_bookmarked))}>
                    {p.is_bookmarked
                      ? <BookmarkCheck className="h-4 w-4 text-blue-500" />
                      : <Bookmark className="h-4 w-4 text-gray-300 hover:text-gray-500" />}
                  </button>
                </div>

                <h3 className="text-sm font-semibold text-gray-900 mb-2">{p.title}</h3>
                <div className="text-xs text-gray-600 line-clamp-4 mb-3">
                  <MarkdownRenderer content={p.description.slice(0, 400)} />
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={p.status === 'completed' ? 'default' : p.status === 'in_progress' ? 'secondary' : 'outline'} className="text-xs">
                    {p.status === 'in_progress' ? 'In Progress' : p.status === 'completed' ? 'Done' : 'Suggested'}
                  </Badge>
                  {p.status === 'suggested' && (
                    <Button size="sm" variant="ghost" className="h-6 text-xs gap-1 ml-auto" onClick={() => updateStatus(p.id, 'in_progress')}>
                      <Play className="h-3 w-3" /> Start
                    </Button>
                  )}
                  {p.status === 'in_progress' && (
                    <Button size="sm" variant="ghost" className="h-6 text-xs gap-1 ml-auto" onClick={() => updateStatus(p.id, 'completed')}>
                      Mark Done
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
