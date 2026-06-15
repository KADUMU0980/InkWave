import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import Comment from '@/models/Comment';

// PUT /api/comments/[id]
export async function PUT(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const comment = await Comment.findById(params.id);
    if (!comment || comment.isDeleted) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }
    if (comment.authorId.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { content } = await req.json();
    if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 });

    comment.content = content.trim();
    await comment.save();
    await comment.populate('authorId', 'name avatar');

    return NextResponse.json({ comment: { ...comment.toObject(), replies: [] } });
  } catch (err) {
    console.error('[comment PUT]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE /api/comments/[id]
export async function DELETE(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const comment = await Comment.findById(params.id);
    if (!comment || comment.isDeleted) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const isOwner = comment.authorId.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    comment.isDeleted = true;
    comment.content   = '[deleted]';
    await comment.save();

    return NextResponse.json({ message: 'Comment deleted' });
  } catch (err) {
    console.error('[comment DELETE]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
