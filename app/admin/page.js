'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { formatDate, timeAgo } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';

function StatCard({ label, value, icon, color }) {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border shadow-soft">
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>{label}</span>
      </div>
      <p className="text-3xl font-bold font-heading text-gray-900 dark:text-slate-100">{value?.toLocaleString()}</p>
    </div>
  );
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router   = useRouter();
  const [stats,  setStats]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab,    setTab]    = useState('overview');

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') { router.push('/'); return; }
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then((d) => setStats(d))
      .finally(() => setLoading(false));
  }, [session, status, router]);

  if (status === 'loading' || loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  if (!stats) return null;

  const { stats: s, recentUsers, recentPosts } = stats;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 page-transition">
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-slate-100">Admin Dashboard</h1>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">Admin Only</span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
        <StatCard label="Users"     value={s.users}      icon="👥" color="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" />
        <StatCard label="Posts"     value={s.posts}      icon="📝" color="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" />
        <StatCard label="Published" value={s.published}  icon="🚀" color="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" />
        <StatCard label="Drafts"    value={s.drafts}     icon="✏️" color="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" />
        <StatCard label="Comments"  value={s.comments}   icon="💬" color="bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400" />
        <StatCard label="Views"     value={s.totalViews} icon="👀" color="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-100 dark:border-dark-border">
        {['overview', 'users', 'posts'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px
              ${tab === t
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Recent users */}
      {(tab === 'overview' || tab === 'users') && (
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">Recent Users</h2>
          <div className="rounded-2xl overflow-hidden border border-gray-100 dark:border-dark-border bg-white dark:bg-dark-card">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-dark-border">
                <tr>
                  {['User', 'Email', 'Role', 'Joined'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-dark-border">
                {recentUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar src={u.avatar} name={u.name} size="xs" />
                        <span className="font-medium text-gray-900 dark:text-slate-100">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                        ${u.role === 'admin'
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                          : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300'
                        }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{timeAgo(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent posts */}
      {(tab === 'overview' || tab === 'posts') && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">Recent Posts</h2>
          <div className="rounded-2xl overflow-hidden border border-gray-100 dark:border-dark-border bg-white dark:bg-dark-card">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-dark-border">
                <tr>
                  {['Title', 'Author', 'Status', 'Views', 'Likes'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-dark-border">
                {recentPosts.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3 max-w-xs">
                      <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer"
                        className="font-medium text-gray-900 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400 truncate block">
                        {p.title}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{p.author?.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                        ${p.status === 'published'
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                        }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{p.views}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{p.likes?.length || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
