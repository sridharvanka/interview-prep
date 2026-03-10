import { NextRequest, NextResponse } from 'next/server';
import { getAnalytics } from '@/lib/db/queries/analytics';
import type { Role } from '@/lib/db/types';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const role = searchParams.get('role') as Role | null;
  const period = parseInt(searchParams.get('period') ?? '30');

  const data = getAnalytics({ role: role ?? undefined, periodDays: period });
  return NextResponse.json(data);
}
