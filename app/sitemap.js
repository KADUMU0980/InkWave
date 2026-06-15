import { connectDB } from '@/lib/mongodb';
import Post from '@/models/Post';

export default async function sitemap() {
  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000';

  try {
    await connectDB();
    const posts = await Post.find({ status: 'published' })
      .select('slug updatedAt')
      .lean();

    const postUrls = posts.map((post) => ({
      url:          `${base}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    return [
      { url: base, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
      { url: `${base}/blog`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
      ...postUrls,
    ];
  } catch {
    return [
      { url: base, lastModified: new Date() },
    ];
  }
}
