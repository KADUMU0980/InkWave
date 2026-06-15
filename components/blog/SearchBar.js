'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounce } from '@/hooks/useDebounce';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';

export default function SearchBar({ onSelect }) {
  const [query,    setQuery]    = useState('');
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [open,     setOpen]     = useState(false);
  const debouncedQ = useDebounce(query, 300);
  const ref        = useRef(null);
  const router     = useRouter();

  useEffect(() => {
    if (!debouncedQ || debouncedQ.length < 2) { setResults([]); setOpen(false); return; }
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(debouncedQ)}`)
      .then((r) => r.json())
      .then((data) => { setResults(data.results || []); setOpen(true); })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQ]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (slug) => {
    setOpen(false);
    setQuery('');
    onSelect?.();
    router.push(`/blog/${slug}`);
  };

  return (
    <div ref={ref} className="relative w-full">
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          placeholder="Search articles…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-full text-sm bg-gray-100 dark:bg-slate-800
                     border border-transparent focus:border-primary-400 focus:bg-white dark:focus:bg-dark-card
                     text-gray-900 dark:text-slate-100 placeholder-gray-400
                     outline-none transition-all duration-200"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-white dark:bg-dark-card
                       border border-gray-100 dark:border-dark-border shadow-xl z-50 overflow-hidden"
          >
            {results.map((post) => (
              <button
                key={post.slug}
                onClick={() => handleSelect(post.slug)}
                className="w-full flex items-start gap-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-800
                           transition-colors text-left border-b border-gray-50 dark:border-dark-border last:border-0"
              >
                {post.featuredImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.featuredImage} alt={post.title}
                    className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{post.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {post.category && (
                      <Badge color={post.category.color}>{post.category.name}</Badge>
                    )}
                    <span className="text-xs text-gray-400">{post.readTime} min read</span>
                  </div>
                </div>
              </button>
            ))}
            <div className="p-2 border-t border-gray-50 dark:border-dark-border">
              <button
                onClick={() => { router.push(`/blog?search=${encodeURIComponent(query)}`); setOpen(false); }}
                className="w-full text-xs text-center text-primary-600 dark:text-primary-400 py-1 hover:underline"
              >
                See all results for &quot;{query}&quot;
              </button>
            </div>
          </motion.div>
        )}
        {open && results.length === 0 && !loading && query.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute top-full left-0 right-0 mt-2 p-4 rounded-xl bg-white dark:bg-dark-card
                       border border-gray-100 dark:border-dark-border shadow-xl z-50 text-center"
          >
            <p className="text-sm text-gray-500 dark:text-slate-400">No results for &quot;{query}&quot;</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
