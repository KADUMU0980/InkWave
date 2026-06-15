import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import readingTime from 'reading-time';
import { format, formatDistanceToNow } from 'date-fns';

/** Merge Tailwind classes safely */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** Format a date as "Jun 14, 2026" */
export function formatDate(date) {
  return format(new Date(date), 'MMM d, yyyy');
}

/** Format as "3 days ago" */
export function timeAgo(date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

/** Calculate reading time from HTML or plain text */
export function calcReadTime(content) {
  // strip HTML tags for accurate word count
  const text = content.replace(/<[^>]+>/g, ' ');
  const stats = readingTime(text);
  return Math.max(1, Math.round(stats.minutes));
}

/** Generate a short excerpt from HTML content */
export function generateExcerpt(html, maxLength = 160) {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).replace(/\s+\S*$/, '') + '…';
}

/** Safely parse JSON, returns fallback on error */
export function safeJson(str, fallback = null) {
  try { return JSON.parse(str); } catch { return fallback; }
}

/** Check if a string is a valid MongoDB ObjectId */
export function isValidObjectId(id) {
  return /^[a-f\d]{24}$/i.test(id);
}

/** Build a query string from an object, omitting null/undefined values */
export function buildQuery(params) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== null && v !== undefined && v !== '') qs.set(k, v);
  }
  return qs.toString() ? `?${qs.toString()}` : '';
}
