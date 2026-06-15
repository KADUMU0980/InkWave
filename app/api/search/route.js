import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { rateLimit } from '@/lib/rateLimit';
import Post from '@/models/Post';

export async function GET(req) {
  const rl = rateLimit(req, { limit: 30, window: 60_000 });
  if (!rl.success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  await connectDB();

  const results = await Post.find(
    { $text: { $search: q }, status: 'published' },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(8)
    .select('title slug excerpt featuredImage readTime createdAt')
    .populate('author',   'name avatar')
    .populate('category', 'name slug color')
    .lean();

  return NextResponse.json({ results });
}
