import { cn } from '@/lib/utils';

const sizeMap = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-14 h-14 text-xl',
  xl: 'w-20 h-20 text-2xl',
};

export default function Avatar({ src, alt, name, size = 'md', className }) {
  const initials = name
    ? name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <div className={cn('relative rounded-full overflow-hidden flex-shrink-0 ring-2 ring-white dark:ring-dark-card', sizeMap[size], className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt || name || 'avatar'} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-400 to-accent-500 text-white font-semibold">
          {initials}
        </div>
      )}
    </div>
  );
}
