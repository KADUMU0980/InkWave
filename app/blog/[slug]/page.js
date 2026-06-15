import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import CommentThread from '@/components/blog/CommentThread';
import LikeButton from '@/components/blog/LikeButton';
import BookmarkButton from '@/components/blog/BookmarkButton';
import ReadingProgress from '@/components/blog/ReadingProgress';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import { connectDB } from '@/lib/mongodb';
import Post from '@/models/Post';
import Category from '@/models/Category';
import User from '@/models/User';

async function getPost(slug) {
  try {
    await connectDB();
    const post = await Post.findOneAndUpdate(
      { slug, status: 'published' },
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('author', 'name avatar bio')
      .populate('category', 'name slug color icon')
      .lean();
      
    if (!post) return null;
    return JSON.parse(JSON.stringify(post));
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function generateMetadata({ params }) {
  const post = await getPost(params.slug);
  if (!post) return { title: 'Post Not Found' };
  return {
    title:       post.title,
    description: post.excerpt,
    openGraph: {
      title:       post.title,
      description: post.excerpt,
      images:      post.featuredImage ? [{ url: post.featuredImage }] : [],
      type:        'article',
      publishedTime: post.createdAt,
      authors:     [post.author?.name],
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.excerpt },
  };
}

export default async function PostPage({ params }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  return (
    <>
      <ReadingProgress />
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 page-transition">
        {/* Header */}
        <header className="mb-8">
          {post.category && (
            <div className="mb-4">
              <Badge color={post.category.color}>{post.category.icon} {post.category.name}</Badge>
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black text-gray-900 dark:text-slate-100 leading-tight mb-5">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="text-xl text-gray-600 dark:text-slate-400 leading-relaxed mb-6">{post.excerpt}</p>
          )}

          {/* Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-gray-100 dark:border-dark-border">
            <div className="flex items-center gap-3">
              <Avatar src={post.author?.avatar} name={post.author?.name} size="md" />
              <div>
                <Link href={`/profile/${post.author?._id}`}
                  className="font-semibold text-gray-900 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  {post.author?.name}
                </Link>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {formatDate(post.createdAt)} · {post.readTime} min read · {post.views} views
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LikeButton postSlug={post.slug} initialLikes={post.likes?.length || 0} />
              <BookmarkButton postSlug={post.slug} />
            </div>
          </div>
        </header>

        {/* Featured image */}
        {post.featuredImage && (
          <div className="relative rounded-2xl overflow-hidden mb-10 aspect-video">
            <Image
              src={post.featuredImage}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content */}
        <div
          className="prose prose-lg dark:prose-invert max-w-none
                     prose-headings:font-heading prose-headings:font-bold
                     prose-a:text-primary-600 dark:prose-a:text-primary-400
                     prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-gray-100 dark:border-dark-border">
            {post.tags.map((tag) => (
              <Link key={tag} href={`/blog?tag=${tag}`} className="tag-pill">#{tag}</Link>
            ))}
          </div>
        )}

        {/* Author card */}
        {post.author && (
          <div className="mt-10 p-6 rounded-2xl bg-gray-50 dark:bg-slate-800/50 flex flex-col sm:flex-row gap-4 items-start">
            <Avatar src={post.author.avatar} name={post.author.name} size="lg" />
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Written by</p>
              <Link href={`/profile/${post.author._id}`}
                className="text-lg font-semibold text-gray-900 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400">
                {post.author.name}
              </Link>
              {post.author.bio && (
                <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">{post.author.bio}</p>
              )}
            </div>
          </div>
        )}

        {/* Comments */}
        <CommentThread postSlug={post.slug} />
      </article>
    </>
  );
}
