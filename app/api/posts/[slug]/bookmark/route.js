import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import Post from '@/models/Post';
import User from '@/models/User';

export async function POST(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const post = await Post.findOne({ slug: params.slug });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const user = await User.findById(session.user.id);
    const isBookmarked = user.bookmarks.map(String).includes(post._id.toString());

    if (isBookmarked) {
      user.bookmarks.pull(post._id);
    } else {
      user.bookmarks.push(post._id);
    }
    await user.save();

    return NextResponse.json({ bookmarked: !isBookmarked });
  } catch (err) {
    console.error('[bookmark]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
