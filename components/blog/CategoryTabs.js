'use client';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function CategoryTabs({ categories, selected, onSelect }) {
  const all = [{ _id: '', name: 'All', slug: '', color: '#6366f1', icon: '✨' }, ...categories];

  return (
    <div className="relative flex gap-1 overflow-x-auto scrollbar-hide pb-1">
      {all.map((cat) => {
        const isActive = selected === cat.slug;
        return (
          <button
            key={cat._id || 'all'}
            onClick={() => onSelect(cat.slug)}
            className={cn(
              'relative flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap',
              'transition-colors duration-200 flex-shrink-0',
              isActive
                ? 'text-white'
                : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'
            )}
          >
            {isActive && (
              <motion.span
                layoutId="catActive"
                className="absolute inset-0 rounded-full"
                style={{ background: `linear-gradient(135deg, ${cat.color}, ${cat.color}cc)` }}
                transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className="relative z-10">{cat.icon}</span>
            <span className="relative z-10">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
