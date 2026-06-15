import { NextResponse } from 'next/server';
import { connectDB } from '../../../../lib/mongodb';
import { auth } from '../../../../lib/auth';
import { generateExcerpt, calcReadTime } from '../../../../lib/utils';
import Post from '../../../../models/Post';
import Category from '../../../../models/Category';

// GET /api/posts/[slug]
export async function GET(req, { params }) {
  try {
    await connectDB();
    const post = await Post.findOneAndUpdate(
      { slug: params.slug, status: 'published' },
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('author',   'name avatar bio')
      .populate('category', 'name slug color icon')
      .lean();

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (err) {
    console.error('[post GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// PUT /api/posts/[slug]
export async function PUT(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const post = await Post.findOne({ slug: params.slug });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const isOwner = post.author.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body    = await req.json();
    const updates = {
      title:         body.title        ?? post.title,
      content:       body.content      ?? post.content,
      featuredImage: body.featuredImage ?? post.featuredImage,
      category:      body.category     ?? post.category,
      tags:          body.tags         ?? post.tags,
      status:        body.status       ?? post.status,
    };

    if (body.content) {
      updates.excerpt  = body.excerpt || generateExcerpt(body.content);
      updates.readTime = calcReadTime(body.content);
    }

    const updated = await Post.findByIdAndUpdate(post._id, updates, { new: true })
      .populate('author',   'name avatar')
      .populate('category', 'name slug color icon');

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error('[post PUT]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE /api/posts/[slug]
export async function DELETE(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const post = await Post.findOne({ slug: params.slug });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const isOwner = post.author.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await post.deleteOne();

    // decrement category postCount
    if (post.category) {
      await Category.findByIdAndUpdate(post.category, { $inc: { postCount: -1 } });
    }

    return NextResponse.json({ message: 'Post deleted' });
  } catch (err) {
    console.error('[post DELETE]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
