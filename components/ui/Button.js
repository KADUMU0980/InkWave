'use client';
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  primary:   'bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:from-primary-600 hover:to-accent-600 shadow-glow',
  secondary: 'bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border text-gray-900 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800',
  ghost:     'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800',
  danger:    'bg-red-500 hover:bg-red-600 text-white',
  outline:   'border-2 border-primary-500 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20',
};

const sizes = {
  sm:  'px-3 py-1.5 text-sm gap-1.5',
  md:  'px-5 py-2.5 text-sm gap-2',
  lg:  'px-7 py-3 text-base gap-2.5',
  xl:  'px-8 py-4 text-lg gap-3',
  icon:'p-2',
};

export default function Button({
  children,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  className,
  onClick,
  type     = 'button',
  href,
  ...props
}) {
  const [ripples, setRipples] = useState([]);
  const btnRef = useRef(null);

  function handleRipple(e) {
    const rect   = btnRef.current.getBoundingClientRect();
    const x      = e.clientX - rect.left;
    const y      = e.clientY - rect.top;
    const id     = Date.now();
    setRipples((r) => [...r, { x, y, id }]);
    setTimeout(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 700);
    onClick?.(e);
  }

  const base = cn(
    'relative inline-flex items-center justify-center font-medium rounded-full',
    'transition-all duration-200 overflow-hidden select-none',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
    variants[variant],
    sizes[size],
    className
  );

  const content = (
    <>
      {loading ? (
        <span className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
      ) : null}
      {!loading && children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute bg-white/30 rounded-full animate-ripple pointer-events-none"
          style={{ left: r.x - 10, top: r.y - 10, width: 20, height: 20 }}
        />
      ))}
    </>
  );

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled || loading}
      onClick={handleRipple}
      className={base}
      {...props}
    >
      {content}
    </button>
  );
}
