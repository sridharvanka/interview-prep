import { NextRequest, NextResponse } from 'next/server';
import { getTopics, createTopic } from '@/lib/db/queries/topics';
import type { Role, Difficulty } from '@/lib/db/types';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const role = searchParams.get('role') as Role | 'all' | null;
  const category = searchParams.get('category') ?? undefined;
  const search = searchParams.get('search') ?? undefined;
  const limit = parseInt(searchParams.get('limit') ?? '100');
  const offset = parseInt(searchParams.get('offset') ?? '0');

  const result = getTopics({ role: role ?? 'all', category, search, limit, offset });
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const topic = createTopic({
    title: body.title,
    description: body.description,
    role: body.role as Role,
    category: body.category,
    difficulty: body.difficulty as Difficulty | undefined,
    tags: body.tags,
  });
  return NextResponse.json({ topic }, { status: 201 });
}
