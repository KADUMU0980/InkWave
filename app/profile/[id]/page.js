'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Avatar from '@/components/ui/Avatar';
import PostCard from '@/components/blog/PostCard';
import { ProfileSkeleton, PostCardSkeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function ProfilePage() {
  const { id }          = useParams();
  const { data: session } = useSession();
  const router          = useRouter();

  const [user,    setUser]    = useState(null);
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name,    setName]    = useState('');
  const [bio,     setBio]     = useState('');
  const [saving,  setSaving]  = useState(false);

  const isOwn = session?.user?.id === id;

  useEffect(() => {
    fetch(`/api/users/${id}/profile`)
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user);
        setPosts(d.posts || []);
        setName(d.user?.name || '');
        setBio(d.user?.bio || '');
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave() {
    setSaving(true);
    const res  = await fetch(`/api/users/${id}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, bio }),
    });
    const data = await res.json();
    if (res.ok) { setUser(data.user); setEditing(false); }
    setSaving(false);
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <ProfileSkeleton />
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1,2,3,4].map(i => <PostCardSkeleton key={i} />)}
      </div>
    </div>
  );

  if (!user) return (
    <div className="text-center py-24">
      <p className="text-5xl mb-4">😔</p>
      <p className="text-gray-500 dark:text-slate-400">User not found</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 page-transition">
      {/* Profile card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border shadow-soft mb-10">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <Avatar src={user.avatar} name={user.name} size="xl" />
          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <Input id="pname" label="Name" value={name} onChange={(e) => setName(e.target.value)} />
                <textarea
                  placeholder="Short bio…"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={2}
                  maxLength={300}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-dark-border
                             bg-gray-50 dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100
                             outline-none focus:border-primary-400 resize-none"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSave} loading={saving}>Save</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-slate-100">{user.name}</h1>
                  {user.role === 'admin' && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">Admin</span>
                  )}
                </div>
                <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{user.email}</p>
                {user.bio && <p className="text-sm text-gray-700 dark:text-slate-300 mt-2">{user.bio}</p>}
                <p className="text-xs text-gray-400 mt-2">Member since {formatDate(user.createdAt)}</p>
              </>
            )}
          </div>
          {isOwn && !editing && (
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Edit Profile</Button>
          )}
        </div>

        <div className="mt-5 pt-5 border-t border-gray-100 dark:border-dark-border flex gap-6">
          <div className="text-center">
            <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{posts.length}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">Posts</p>
          </div>
        </div>
      </div>

      {/* Posts */}
      <h2 className="text-xl font-heading font-bold text-gray-900 dark:text-slate-100 mb-6">Published Posts</h2>
      {posts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-gray-500 dark:text-slate-400">No published posts yet</p>
          {isOwn && <Button className="mt-4" size="sm" onClick={() => router.push('/write')}>Write your first post</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post, i) => <PostCard key={post._id} post={post} index={i} />)}
        </div>
      )}
    </div>
  );
}
