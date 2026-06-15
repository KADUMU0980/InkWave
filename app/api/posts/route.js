import { NextResponse } from 'next/server';
import slugify from 'slugify';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';
import { generateExcerpt, calcReadTime } from '@/lib/utils';
import Post from '@/models/Post';
import Category from '@/models/Category';

// GET /api/posts?page=1&category=&search=&tag=&status=published
export async function GET(req) {
  const rl = rateLimit(req);
  if (!rl.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const page     = Math.max(1, parseInt(searchParams.get('page')  || '1'));
  const limit    = Math.min(20, parseInt(searchParams.get('limit') || '9'));
  const category = searchParams.get('category');
  const search   = searchParams.get('search');
  const tag      = searchParams.get('tag');
  const status   = searchParams.get('status') || 'published';

  await connectDB();

  const query = { status };
  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (cat) query.category = cat._id;
  }
  if (tag)    query.tags = { $in: [tag.toLowerCase()] };
  if (search) query.$text = { $search: search };

  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'name avatar')
      .populate('category', 'name slug color icon')
      .lean(),
    Post.countDocuments(query),
  ]);

  return NextResponse.json({
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  });
}

// POST /api/posts
export async function POST(req) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, content, featuredImage, category, tags, status = 'draft' } = body;

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    await connectDB();

    let slug = slugify(title, { lower: true, strict: true });
    // ensure uniqueness
    const existing = await Post.findOne({ slug });
    if (existing) slug = `${slug}-${Date.now()}`;

    const post = await Post.create({
      title: title.trim(),
      slug,
      content,
      excerpt:       body.excerpt || generateExcerpt(content),
      featuredImage: featuredImage || '',
      author:        session.user.id,
      category:      category || null,
      tags:          Array.isArray(tags) ? tags.map((t) => t.toLowerCase().trim()) : [],
      status,
      readTime:      calcReadTime(content),
    });

    // bump category postCount
    if (category) {
      await Category.findByIdAndUpdate(category, { $inc: { postCount: 1 } });
    }

    const populated = await post.populate([
      { path: 'author',   select: 'name avatar' },
      { path: 'category', select: 'name slug color icon' },
    ]);

    return NextResponse.json({ post: populated }, { status: 201 });
  } catch (err) {
    console.error('[posts POST]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
