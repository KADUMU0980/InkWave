import { cn } from '@/lib/utils';

export default function Card({ children, className, glass = false, hover = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border transition-all duration-300',
        glass
          ? 'glass'
          : 'bg-white dark:bg-dark-card border-gray-100 dark:border-dark-border shadow-soft',
        hover && 'card-hover cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
