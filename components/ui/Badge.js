import { cn } from '@/lib/utils';

export default function Badge({ children, color = '#6366f1', className }) {
  const hex = color.replace('#', '');
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold',
        className
      )}
      style={{
        backgroundColor: `${color}20`,
        color,
        border: `1px solid ${color}40`,
      }}
    >
      {children}
    </span>
  );
}
