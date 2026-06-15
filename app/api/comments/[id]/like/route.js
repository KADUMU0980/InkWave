import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import Comment from '@/models/Comment';

export async function POST(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const comment = await Comment.findById(params.id);
    if (!comment || comment.isDeleted) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const userId  = session.user.id;
    const hasLiked = comment.likes.map(String).includes(userId);

    if (hasLiked) {
      comment.likes.pull(userId);
    } else {
      comment.likes.push(userId);
    }
    await comment.save();

    return NextResponse.json({ likes: comment.likes.length, liked: !hasLiked });
  } catch (err) {
    console.error('[comment like]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
