'use client';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';

export default function LikeButton({ postSlug, initialLikes = 0, initialLiked = false }) {
  const { data: session } = useSession();
  const [likes,   setLikes]   = useState(initialLikes);
  const [liked,   setLiked]   = useState(initialLiked);
  const [loading, setLoading] = useState(false);
  const [bounce,  setBounce]  = useState(false);

  async function toggle() {
    if (!session || loading) return;
    setLoading(true);

    // Optimistic update
    setLiked((l) => !l);
    setLikes((n) => liked ? n - 1 : n + 1);
    setBounce(true);
    setTimeout(() => setBounce(false), 400);

    try {
      const res  = await fetch(`/api/posts/${postSlug}/like`, { method: 'POST' });
      const data = await res.json();
      setLikes(data.likes);
      setLiked(data.liked);
    } catch {
      // revert
      setLiked((l) => !l);
      setLikes((n) => liked ? n + 1 : n - 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={!session}
      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
        border ${liked
          ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'
          : 'bg-white dark:bg-dark-card border-gray-200 dark:border-dark-border text-gray-600 dark:text-slate-400 hover:border-red-300 hover:text-red-500'
        } ${!session ? 'cursor-default opacity-70' : 'cursor-pointer'}`}
    >
      <motion.svg
        animate={bounce ? { scale: [1, 1.4, 1] } : { scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-4 h-4"
        fill={liked ? 'currentColor' : 'none'}
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </motion.svg>
      {likes}
    </button>
  );
}
