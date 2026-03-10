import { NextRequest, NextResponse } from 'next/server';
import { getSettings, updateSettings } from '@/lib/db/queries/settings';

export async function GET() {
  return NextResponse.json(getSettings());
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const settings = updateSettings(body);
  return NextResponse.json(settings);
}
