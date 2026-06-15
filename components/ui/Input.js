'use client';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function Input({
  label,
  error,
  type     = 'text',
  id,
  className,
  value,
  onChange,
  required,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value !== undefined ? String(value).length > 0 : false;

  return (
    <div className="relative w-full">
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        placeholder=" "
        className={cn(
          'peer w-full px-4 pt-6 pb-2 rounded-xl border-2 bg-white dark:bg-dark-card',
          'text-gray-900 dark:text-slate-100',
          'outline-none transition-all duration-200',
          error
            ? 'border-red-400 focus:border-red-500'
            : 'border-gray-200 dark:border-dark-border focus:border-primary-500',
          className
        )}
        {...props}
      />
      {label && (
        <label
          htmlFor={id}
          className={cn(
            'absolute left-4 transition-all duration-200 pointer-events-none',
            'text-gray-500 dark:text-slate-400',
            focused || hasValue
              ? 'top-1.5 text-xs font-medium text-primary-600 dark:text-primary-400'
              : 'top-4 text-sm'
          )}
        >
          {label}{required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
      )}
      {error && (
        <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
          <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
