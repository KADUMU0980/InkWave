'use client';
import { useState } from 'react';
import { useSession } from 'next-auth/react';

export default function BookmarkButton({ postSlug, initialBookmarked = false }) {
  const { data: session } = useSession();
  const [saved,   setSaved]   = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!session || loading) return;
    setLoading(true);
    setSaved((s) => !s); // optimistic
    try {
      const res  = await fetch(`/api/posts/${postSlug}/bookmark`, { method: 'POST' });
      const data = await res.json();
      setSaved(data.bookmarked);
    } catch {
      setSaved((s) => !s); // revert
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={!session}
      title={saved ? 'Remove bookmark' : 'Bookmark'}
      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all border
        ${saved
          ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400'
          : 'bg-white dark:bg-dark-card border-gray-200 dark:border-dark-border text-gray-600 dark:text-slate-400 hover:border-amber-300 hover:text-amber-500'
        } ${!session ? 'cursor-default opacity-70' : 'cursor-pointer'}`}
    >
      <svg className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
      </svg>
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}
