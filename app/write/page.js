'use client';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { generateExcerpt } from '@/lib/utils';

// Load TipTap editor client-side only
const PostEditor = dynamic(() => import('@/components/blog/PostEditor'), { ssr: false });

export default function WritePage() {
  const { data: session, status } = useSession();
  const router    = useRouter();

  const [title,         setTitle]         = useState('');
  const [content,       setContent]       = useState('');
  const [excerpt,       setExcerpt]       = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [categories,    setCategories]    = useState([]);
  const [category,      setCategory]      = useState('');
  const [tags,          setTags]          = useState('');
  const [postStatus,    setPostStatus]    = useState('draft');
  const [uploading,     setUploading]     = useState(false);
  const [saving,        setSaving]        = useState(false);
  const [error,         setError]         = useState('');

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d.categories || []));
  }, []);

  if (status === 'loading') return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" /></div>;
  if (!session) { router.push('/login'); return null; }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'blog/featured');
    const res  = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.url) setFeaturedImage(data.url);
    setUploading(false);
  }

  async function handleSave(status) {
    if (!title.trim()) { setError('Title is required'); return; }
    if (!content)      { setError('Content is required'); return; }
    setError('');
    setSaving(true);

    const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);

    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content,
        excerpt: excerpt || generateExcerpt(content),
        featuredImage,
        category: category || null,
        tags: tagList,
        status,
      }),
    });

    const data = await res.json();
    setSaving(false);

    if (res.ok) {
      router.push(`/blog/${data.post.slug}`);
    } else {
      setError(data.error || 'Failed to save post');
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 page-transition">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-slate-100">New Post</h1>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => handleSave('draft')} loading={saving}>
            Save Draft
          </Button>
          <Button size="sm" onClick={() => handleSave('published')} loading={saving}>
            Publish
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main editor */}
        <div className="lg:col-span-2 space-y-4">
          <input
            type="text"
            placeholder="Post title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-3xl font-heading font-bold bg-transparent border-none outline-none
                       text-gray-900 dark:text-slate-100 placeholder-gray-300 dark:placeholder-slate-600"
          />
          <PostEditor content={content} onChange={setContent} />
        </div>

        {/* Sidebar settings */}
        <div className="space-y-5">
          {/* Featured image */}
          <div className="p-4 rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Featured Image</h3>
            {featuredImage ? (
              <div className="relative rounded-xl overflow-hidden aspect-video mb-2">
                <Image src={featuredImage} alt="Featured" fill className="object-cover" />
              </div>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-gray-200 dark:border-dark-border
                             flex items-center justify-center h-36 mb-2">
                <span className="text-3xl">🖼</span>
              </div>
            )}
            <label className="cursor-pointer">
              <span className={`block text-center text-sm px-3 py-2 rounded-lg
                ${uploading ? 'opacity-50 cursor-wait' : 'hover:bg-gray-50 dark:hover:bg-slate-800'}
                text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800/30 transition-colors`}>
                {uploading ? 'Uploading…' : featuredImage ? 'Change Image' : 'Upload Image'}
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>

          {/* Category */}
          <div className="p-4 rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Category</h3>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border
                         bg-gray-50 dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100
                         outline-none focus:border-primary-400 transition-colors"
            >
              <option value="">No category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div className="p-4 rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Tags</h3>
            <input
              type="text"
              placeholder="tag1, tag2, tag3"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border
                         bg-gray-50 dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100
                         outline-none focus:border-primary-400 transition-colors"
            />
            <p className="text-xs text-gray-400 mt-1">Comma-separated</p>
          </div>

          {/* Excerpt */}
          <div className="p-4 rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Excerpt</h3>
            <textarea
              placeholder="Short description (auto-generated if empty)…"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={3}
              maxLength={300}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border
                         bg-gray-50 dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100
                         outline-none focus:border-primary-400 transition-colors resize-none"
            />
          </div>

          {/* Status */}
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" size="sm" onClick={() => handleSave('draft')} loading={saving}>
              💾 Save Draft
            </Button>
            <Button className="flex-1" size="sm" onClick={() => handleSave('published')} loading={saving}>
              🚀 Publish
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
