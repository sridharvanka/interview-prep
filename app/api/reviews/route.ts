import { NextRequest, NextResponse } from 'next/server';
import { getDueReviews, submitReview, getUpcomingReviewCounts } from '@/lib/db/queries/reviews';
import { getSettings } from '@/lib/db/queries/settings';
import type { Quality, Role } from '@/lib/db/types';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const role = searchParams.get('role') as Role | null;

  const settings = getSettings();
  const dueReviews = getDueReviews({ role: role ?? settings.activeRole, limit: 200 });
  const upcoming = getUpcomingReviewCounts(14);

  return NextResponse.json({ dueReviews, upcoming });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { topicId, quality, sessionType } = body;

  if (quality === undefined || quality < 0 || quality > 5) {
    return NextResponse.json({ error: 'quality must be 0-5' }, { status: 400 });
  }

  const settings = getSettings();
  const result = submitReview(
    parseInt(topicId),
    quality as Quality,
    sessionType ?? 'review',
    settings.sm2Mode
  );

  return NextResponse.json(result);
}
