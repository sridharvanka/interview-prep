import { NextRequest, NextResponse } from 'next/server';
import { getTopicById, updateTopic, deleteTopic, getStudyContent } from '@/lib/db/queries/topics';
import { getSRCard } from '@/lib/db/queries/reviews';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = getTopicById(parseInt(id));
  if (!topic) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const srCard = getSRCard(topic.id);
  const studyContent = getStudyContent(topic.id);

  return NextResponse.json({ topic, srCard, studyContent: studyContent ?? null });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const topic = updateTopic(parseInt(id), body);
  if (!topic) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ topic });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = deleteTopic(parseInt(id));
  if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
