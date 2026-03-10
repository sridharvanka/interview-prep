import { NextRequest, NextResponse } from 'next/server';
import { getTopicById, getStudyContent, upsertStudyContent } from '@/lib/db/queries/topics';
import { createStreamingResponse } from '@/lib/claude/streaming';
import { buildStudyContentPrompt, buildStudyContentSystem } from '@/lib/claude/prompts/study-content';
import { ROLE_CONTEXTS, SHARED_CONTEXT } from '@/lib/claude/client';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topicId = parseInt(id);
  const body = await req.json().catch(() => ({}));
  const forceRegenerate = Boolean(body.forceRegenerate);

  const topic = getTopicById(topicId);
  if (!topic) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Return cached content if available
  if (!forceRegenerate) {
    const cached = getStudyContent(topicId);
    if (cached) {
      return new Response(cached.content as string, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }

  const system = buildStudyContentSystem(topic.role, ROLE_CONTEXTS[topic.role]) + '\n\n' + SHARED_CONTEXT;
  const prompt = buildStudyContentPrompt(topic);

  return createStreamingResponse(
    [{ role: 'user', content: prompt }],
    system,
    3000,
    async (fullText) => {
      upsertStudyContent(topicId, fullText);
    }
  );
}
