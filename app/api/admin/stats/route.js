import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import User from '@/models/User';
import Post from '@/models/Post';
import Comment from '@/models/Comment';

export async function GET(req) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectDB();

    const [
      userCount,
      postCount,
      commentCount,
      publishedCount,
      viewsAgg,
      recentUsers,
      recentPosts,
    ] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Comment.countDocuments({ isDeleted: false }),
      Post.countDocuments({ status: 'published' }),
      Post.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
      User.find().sort({ createdAt: -1 }).limit(10).select('name email avatar role createdAt'),
      Post.find().sort({ createdAt: -1 }).limit(10)
        .populate('author', 'name')
        .select('title slug status views likes createdAt'),
    ]);

    return NextResponse.json({
      stats: {
        users:     userCount,
        posts:     postCount,
        comments:  commentCount,
        published: publishedCount,
        drafts:    postCount - publishedCount,
        totalViews: viewsAgg[0]?.total ?? 0,
      },
      recentUsers,
      recentPosts,
    });
  } catch (err) {
    console.error('[admin stats]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
