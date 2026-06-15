import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import Comment from '@/models/Comment';
import Post from '@/models/Post';

// GET /api/posts/[slug]/comments
export async function GET(req, { params }) {
  try {
    await connectDB();
    const post = await Post.findOne({ slug: params.slug });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const comments = await Comment.find({ postId: post._id, isDeleted: false })
      .populate('authorId', 'name avatar')
      .sort({ createdAt: 1 })
      .lean();

    // Build tree (2-level: top + replies)
    const roots   = [];
    const byId    = {};
    comments.forEach((c) => { byId[c._id] = { ...c, replies: [] }; });
    comments.forEach((c) => {
      if (c.parentId && byId[c.parentId]) {
        byId[c.parentId].replies.push(byId[c._id]);
      } else {
        roots.push(byId[c._id]);
      }
    });

    return NextResponse.json({ comments: roots, total: comments.length });
  } catch (err) {
    console.error('[comments GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// POST /api/posts/[slug]/comments
export async function POST(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const post = await Post.findOne({ slug: params.slug });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const { content, parentId = null } = await req.json();
    if (!content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const comment = await Comment.create({
      postId:   post._id,
      authorId: session.user.id,
      parentId: parentId || null,
      content:  content.trim(),
    });

    const populated = await comment.populate('authorId', 'name avatar');
    return NextResponse.json({ comment: { ...populated.toObject(), replies: [] } }, { status: 201 });
  } catch (err) {
    console.error('[comments POST]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
