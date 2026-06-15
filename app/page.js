import { motion } from 'framer-motion';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import Post from '@/models/Post';
import Category from '@/models/Category';
import User from '@/models/User';
import PostCard from '@/components/blog/PostCard';
import FeaturedCarousel from '@/components/blog/FeaturedCarousel';

async function getData() {
  try {
    await connectDB();
    const [featured, trending, categories] = await Promise.all([
      Post.find({ status: 'published' }).sort({ createdAt: -1 }).limit(5).populate('category', 'name slug color icon').lean(),
      Post.find({ status: 'published' }).sort({ views: -1 }).limit(6).populate('author', 'name avatar').populate('category', 'name slug color icon').lean(),
      Category.find().lean()
    ]);
    return JSON.parse(JSON.stringify({ featured, trending, categories }));
  } catch (err) {
    console.error(err);
    return { featured: [], trending: [], categories: [] };
  }
}

export const metadata = {
  title: 'InkWave — Modern Blogging Platform',
  description: 'Discover stories, ideas, and expertise from writers on any topic.',
};

export default async function HomePage() {
  const { featured, trending, categories } = await getData();
  const session = await auth();

  return (
    <div className="page-transition">
      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        {/* Headline */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 dark:bg-primary-900/30
                          border border-primary-100 dark:border-primary-800/30 text-sm font-medium
                          text-primary-700 dark:text-primary-300 mb-5">
            ✨ Welcome to InkWave
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-black tracking-tight
                         text-gray-900 dark:text-slate-100 mb-5">
            Ideas worth
            <span className="gradient-text"> reading.</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
            Discover stories, ideas, and expertise from writers on any topic.
            Share your perspective with the world.
          </p>
          <div className="flex items-center justify-center gap-4 mt-7">
            <Link href="/blog"
              className="px-7 py-3 rounded-full font-medium text-sm bg-gradient-to-r from-primary-500 to-accent-500
                         text-white shadow-glow hover:from-primary-600 hover:to-accent-600 transition-all">
              Explore Articles
            </Link>
            <Link href={session ? '/write' : '/register'}
              className="px-7 py-3 rounded-full font-medium text-sm border-2 border-gray-200 dark:border-dark-border
                         text-gray-700 dark:text-slate-300 hover:border-primary-400 transition-all">
              Start Writing
            </Link>
          </div>
        </div>

        {/* Featured carousel */}
        {featured.length > 0 && <FeaturedCarousel posts={featured} />}
      </section>

      {/* ─── Trending ─────────────────────────────────────────────────────── */}
      {trending.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-100 dark:border-dark-border">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-heading font-bold text-gray-900 dark:text-slate-100">🔥 Trending</h2>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Most viewed this week</p>
            </div>
            <Link href="/blog" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">See all →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trending.slice(0, 6).map((post, i) => (
              <PostCard key={post._id} post={post} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* ─── Categories ───────────────────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-100 dark:border-dark-border">
          <h2 className="text-2xl font-heading font-bold text-gray-900 dark:text-slate-100 mb-8">📚 Browse Topics</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categories.map((cat) => (
              <Link key={cat._id} href={`/blog?category=${cat.slug}`}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-100 dark:border-dark-border
                           bg-white dark:bg-dark-card hover:-translate-y-1 hover:shadow-card-hover transition-all duration-300"
              >
                <span className="text-3xl">{cat.icon}</span>
                <span className="text-xs font-semibold text-gray-700 dark:text-slate-300 text-center">{cat.name}</span>
                <span className="text-xs text-gray-400">{cat.postCount} posts</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ─── CTA ──────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-500 to-accent-600 p-10 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_70%)]" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-heading font-black text-white mb-4">
              Ready to share your story?
            </h2>
            <p className="text-primary-100 mb-7 max-w-xl mx-auto">
              Join thousands of writers publishing on InkWave. Create your account for free and start writing today.
            </p>
            <Link href={session ? '/write' : '/register'}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white text-primary-700
                         font-semibold text-sm hover:bg-primary-50 transition-colors shadow-lg">
              {session ? '✍️ Start Writing Now' : '✍️ Start Writing Free'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
