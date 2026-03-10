import { NextRequest, NextResponse } from 'next/server';
import { getSRCard, getReviewHistory } from '@/lib/db/queries/reviews';

export async function GET(req: NextRequest, { params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;
  const id = parseInt(topicId);

  const srCard = getSRCard(id);
  if (!srCard) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const history = getReviewHistory(id);
  return NextResponse.json({ srCard, history });
}
