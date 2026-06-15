import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import Post from '@/models/Post';

export async function POST(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const post = await Post.findOne({ slug: params.slug });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const userId    = session.user.id;
    const hasLiked  = post.likes.map(String).includes(userId);

    if (hasLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.push(userId);
    }
    await post.save();

    return NextResponse.json({ likes: post.likes.length, liked: !hasLiked });
  } catch (err) {
    console.error('[like]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
