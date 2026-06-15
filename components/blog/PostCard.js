"use client";

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { formatDate } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';

export default function PostCard({ post, index = 0, featured = false }) {
  const { title, slug, excerpt, featuredImage, author, category, readTime, likes, views, createdAt } = post;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/blog/${slug}`} className="group block h-full">
        <article className={`h-full rounded-2xl overflow-hidden bg-white dark:bg-dark-card
          border border-gray-100 dark:border-dark-border shadow-soft
          transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-card-hover
          ${featured ? 'md:flex md:flex-row' : ''}`}
        >
          {/* Featured image */}
          {featuredImage ? (
            <div className={`relative overflow-hidden flex-shrink-0
              ${featured ? 'md:w-2/5 h-56 md:h-auto' : 'h-48'}`}
            >
              <Image
                src={featuredImage}
                alt={title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes={featured ? '(max-width: 768px) 100vw, 40vw' : '(max-width: 768px) 100vw, 33vw'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          ) : (
            <div className={`relative flex-shrink-0 bg-gradient-to-br from-primary-100 to-accent-100
              dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center
              ${featured ? 'md:w-2/5 h-56 md:h-auto' : 'h-48'}`}
            >
              <span className="text-5xl select-none">{category?.icon || '📝'}</span>
            </div>
          )}

          {/* Content */}
          <div className="p-5 flex flex-col flex-1">
            {/* Category + read time */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {category && (
                <Badge color={category.color}>{category.icon} {category.name}</Badge>
              )}
              <span className="text-xs text-gray-400 dark:text-slate-500">{readTime} min read</span>
            </div>

            <h2 className={`font-heading font-bold text-gray-900 dark:text-slate-100 mb-2
              group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors
              line-clamp-2 ${featured ? 'text-xl md:text-2xl' : 'text-lg'}`}
            >
              {title}
            </h2>

            {excerpt && (
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4 flex-1">
                {excerpt}
              </p>
            )}

            {/* Author + meta */}
            <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100 dark:border-dark-border">
              <div className="flex items-center gap-2">
                <Avatar src={author?.avatar} name={author?.name} size="xs" />
                <div>
                  <p className="text-xs font-medium text-gray-700 dark:text-slate-300">{author?.name}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500">{formatDate(createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-slate-500">
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                  </svg>
                  {likes?.length || 0}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  {views || 0}
                </span>
              </div>
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}
