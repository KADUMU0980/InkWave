'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { timeAgo } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';

function CommentItem({ comment, postSlug, onDelete, depth = 0 }) {
  const { data: session } = useSession();
  const [showReply,  setShowReply]  = useState(false);
  const [editing,    setEditing]    = useState(false);
  const [editText,   setEditText]   = useState(comment.content);
  const [likeCount,  setLikeCount]  = useState(comment.likes?.length || 0);
  const [liked,      setLiked]      = useState(false);
  const [replyText,  setReplyText]  = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replies,    setReplies]    = useState(comment.replies || []);

  const isOwner = session?.user?.id === (comment.authorId?._id || comment.authorId);
  const isAdmin = session?.user?.role === 'admin';

  async function handleLike() {
    if (!session) return;
    const res = await fetch(`/api/comments/${comment._id}/like`, { method: 'POST' });
    const data = await res.json();
    setLikeCount(data.likes);
    setLiked(data.liked);
  }

  async function handleEdit() {
    if (!editText.trim()) return;
    setSubmitting(true);
    const res = await fetch(`/api/comments/${comment._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: editText }),
    });
    if (res.ok) {
      const data = await res.json();
      comment.content = data.comment.content;
    }
    setEditing(false);
    setSubmitting(false);
  }

  async function handleReply() {
    if (!replyText.trim()) return;
    setSubmitting(true);
    const res = await fetch(`/api/posts/${postSlug}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: replyText, parentId: comment._id }),
    });
    if (res.ok) {
      const data = await res.json();
      setReplies((r) => [...r, data.comment]);
      setReplyText('');
      setShowReply(false);
    }
    setSubmitting(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={depth > 0 ? 'ml-8 pl-4 border-l-2 border-gray-100 dark:border-dark-border' : ''}
    >
      <div className="flex gap-3 group">
        <Avatar src={comment.authorId?.avatar} name={comment.authorId?.name} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">{comment.authorId?.name}</span>
            <span className="text-xs text-gray-400">{timeAgo(comment.createdAt)}</span>
          </div>

          {editing ? (
            <div className="space-y-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border
                           bg-gray-50 dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100
                           outline-none focus:border-primary-400 resize-none"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleEdit} loading={submitting}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">{comment.content}</p>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 mt-2">
            <button onClick={handleLike}
              className={`flex items-center gap-1 text-xs transition-colors ${
                liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'}`}>
              <svg className="w-3.5 h-3.5" fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {likeCount}
            </button>

            {depth === 0 && session && (
              <button onClick={() => setShowReply(!showReply)}
                className="text-xs text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                Reply
              </button>
            )}

            {(isOwner || isAdmin) && !editing && (
              <>
                {isOwner && (
                  <button onClick={() => setEditing(true)}
                    className="text-xs text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors opacity-0 group-hover:opacity-100">
                    Edit
                  </button>
                )}
                <button onClick={() => onDelete(comment._id)}
                  className="text-xs text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                  Delete
                </button>
              </>
            )}
          </div>

          {/* Reply form */}
          <AnimatePresence>
            {showReply && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-2 overflow-hidden"
              >
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply…"
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border
                             bg-gray-50 dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100
                             outline-none focus:border-primary-400 resize-none"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleReply} loading={submitting}>Reply</Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowReply(false)}>Cancel</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nested replies */}
      <div className="mt-4 space-y-4">
        {replies.map((r) => (
          <CommentItem key={r._id} comment={r} postSlug={postSlug} onDelete={onDelete} depth={depth + 1} />
        ))}
      </div>
    </motion.div>
  );
}

export default function CommentThread({ postSlug }) {
  const { data: session } = useSession();
  const [comments, setComments] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [text,     setText]     = useState('');
  const [posting,  setPosting]  = useState(false);

  useEffect(() => {
    fetch(`/api/posts/${postSlug}/comments`)
      .then((r) => r.json())
      .then((d) => setComments(d.comments || []))
      .finally(() => setLoading(false));
  }, [postSlug]);

  async function handlePost() {
    if (!text.trim()) return;
    setPosting(true);
    const res = await fetch(`/api/posts/${postSlug}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: text }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments((c) => [data.comment, ...c]);
      setText('');
    }
    setPosting(false);
  }

  async function handleDelete(id) {
    await fetch(`/api/comments/${id}`, { method: 'DELETE' });
    setComments((c) => c.filter((cm) => cm._id !== id));
  }

  return (
    <section className="mt-12">
      <h3 className="text-xl font-bold font-heading text-gray-900 dark:text-slate-100 mb-6">
        💬 {comments.length} Comment{comments.length !== 1 ? 's' : ''}
      </h3>

      {/* Write comment */}
      {session ? (
        <div className="mb-8 flex gap-3">
          <Avatar src={session.user.avatar} name={session.user.name} size="sm" />
          <div className="flex-1 space-y-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share your thoughts…"
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-dark-border
                         bg-white dark:bg-dark-card text-sm text-gray-900 dark:text-slate-100
                         outline-none focus:border-primary-400 resize-none transition-colors"
            />
            <Button onClick={handlePost} loading={posting} size="sm">Post Comment</Button>
          </div>
        </div>
      ) : (
        <div className="mb-8 p-4 rounded-xl bg-gray-50 dark:bg-slate-800/50 text-center">
          <p className="text-sm text-gray-600 dark:text-slate-400">
            <a href="/login" className="text-primary-600 dark:text-primary-400 hover:underline">Sign in</a> to leave a comment
          </p>
        </div>
      )}

      {/* Comment list */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-32 rounded" />
                <div className="skeleton h-4 w-full rounded" />
                <div className="skeleton h-4 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-3">💭</p>
          <p className="text-gray-500 dark:text-slate-400">No comments yet. Be the first!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem key={comment._id} comment={comment} postSlug={postSlug} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
}
