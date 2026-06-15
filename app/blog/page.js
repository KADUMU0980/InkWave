'use client';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import PostCard from '@/components/blog/PostCard';
import CategoryTabs from '@/components/blog/CategoryTabs';
import Pagination from '@/components/ui/Pagination';
import { PostCardSkeleton } from '@/components/ui/Skeleton';
import { buildQuery } from '@/lib/utils';

export default function BlogPage() {
  const searchParams = useSearchParams();
  const router       = useRouter();

  const [posts,       setPosts]       = useState([]);
  const [pagination,  setPagination]  = useState({});
  const [categories,  setCategories]  = useState([]);
  const [loading,     setLoading]     = useState(true);

  const category = searchParams.get('category') || '';
  const search   = searchParams.get('search')   || '';
  const page     = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d.categories || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = buildQuery({ page, category, search, status: 'published', limit: 9 });
    fetch(`/api/posts${qs}`)
      .then((r) => r.json())
      .then((d) => { setPosts(d.posts || []); setPagination(d.pagination || {}); })
      .finally(() => setLoading(false));
  }, [page, category, search]);

  function navigate(params) {
    const current = Object.fromEntries(searchParams.entries());
    const merged  = { ...current, ...params };
    // Remove empty
    Object.keys(merged).forEach((k) => { if (!merged[k]) delete merged[k]; });
    router.push(`/blog?${new URLSearchParams(merged).toString()}`);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 page-transition">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-gray-900 dark:text-slate-100 mb-2">All Articles</h1>
        <p className="text-gray-500 dark:text-slate-400">
          {pagination.total ? `${pagination.total} articles` : 'Browse our collection'}
        </p>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <div className="relative max-w-xl">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            placeholder="Search articles…"
            defaultValue={search}
            onChange={(e) => navigate({ search: e.target.value, page: 1 })}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-dark-border
                       bg-white dark:bg-dark-card text-gray-900 dark:text-slate-100 placeholder-gray-400
                       focus:border-primary-400 outline-none transition-all text-sm"
          />
        </div>
      </div>

      {/* Category tabs */}
      {categories.length > 0 && (
        <div className="mb-8">
          <CategoryTabs
            categories={categories}
            selected={category}
            onSelect={(slug) => navigate({ category: slug, page: 1 })}
          />
        </div>
      )}

      {/* Posts grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[400px]">
        {loading
          ? Array.from({ length: 9 }).map((_, i) => <PostCardSkeleton key={i} />)
          : posts.length === 0
          ? (
            <div className="col-span-3 text-center py-24">
              <p className="text-5xl mb-4">📭</p>
              <p className="text-gray-500 dark:text-slate-400 text-lg">No posts found</p>
              {(search || category) && (
                <button onClick={() => navigate({ search: '', category: '', page: 1 })}
                  className="mt-4 text-sm text-primary-600 dark:text-primary-400 hover:underline">
                  Clear filters
                </button>
              )}
            </div>
          )
          : posts.map((post, i) => <PostCard key={post._id} post={post} index={i} />)
        }
      </div>

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="mt-10">
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(p) => navigate({ page: p })}
          />
        </div>
      )}
    </div>
  );
}
