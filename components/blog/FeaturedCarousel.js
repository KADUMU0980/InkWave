'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

export default function FeaturedCarousel({ posts = [] }) {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => setCurrent((c) => (c + 1) % posts.length), [posts.length]);
  const prev = () => setCurrent((c) => (c - 1 + posts.length) % posts.length);

  // Auto-advance every 5 s
  useEffect(() => {
    if (posts.length <= 1) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [next, posts.length]);

  if (!posts.length) return null;

  const post = posts[current];

  return (
    <div className="relative w-full rounded-3xl overflow-hidden aspect-[16/7] bg-gray-900 group">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          {post.featuredImage ? (
            <Image src={post.featuredImage} alt={post.title} fill className="object-cover" priority />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary-600 to-accent-700" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content overlay */}
      <div className="relative z-10 flex flex-col justify-end h-full p-6 md:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={`text-${current}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            {post.category && (
              <span className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: `${post.category.color}33`, color: post.category.color, border: `1px solid ${post.category.color}55` }}>
                {post.category.icon} {post.category.name}
              </span>
            )}
            <h2 className="text-xl md:text-3xl lg:text-4xl font-heading font-bold text-white mb-3 max-w-2xl line-clamp-2">
              {post.title}
            </h2>
            <p className="text-sm text-white/75 max-w-xl line-clamp-2 mb-4 hidden md:block">{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium
                         bg-white text-gray-900 hover:bg-gray-100 transition-colors shadow-lg">
              Read Article →
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Dots + arrows */}
        {posts.length > 1 && (
          <div className="flex items-center gap-3 mt-6">
            {posts.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`transition-all duration-300 rounded-full ${
                  i === current ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                }`} />
            ))}
          </div>
        )}
      </div>

      {/* Arrow buttons */}
      {posts.length > 1 && (
        <>
          <button onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full
                       bg-black/30 hover:bg-black/50 text-white flex items-center justify-center
                       opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
            ←
          </button>
          <button onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full
                       bg-black/30 hover:bg-black/50 text-white flex items-center justify-center
                       opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
            →
          </button>
        </>
      )}
    </div>
  );
}
