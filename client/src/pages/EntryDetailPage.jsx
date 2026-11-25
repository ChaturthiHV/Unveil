import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, MessageSquare, Flag, Trash2, ExternalLink } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function EntryDetailPage() {
  const { id } = useParams();
  const { user, socket } = useAuth();
  const navigate = useNavigate();

  const [entry, setEntry] = useState(null);
  const [comments, setComments] = useState([]);
  const [chipSummary, setChipSummary] = useState({ counts: {}, assistantNote: '', allowedChips: [] });
  const [commentText, setCommentText] = useState('');
  const [isAnon, setIsAnon] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [eRes, cRes, fRes] = await Promise.all([
        api.get(`/entries/${id}`),
        api.get(`/entries/${id}/comments`),
        api.get(`/entries/${id}/feedback-chips`),
      ]);
      setEntry(eRes.data.entry);
      setComments(cRes.data.comments || []);
      setChipSummary(fRes.data);
    } catch (_) {
      setEntry(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    const handler = (payload) => {
      if (String(payload.entryId) === String(id)) {
        setEntry((prev) => (prev ? { ...prev, voteCount: payload.voteCount } : prev));
      }
    };
    socket.on('vote:updated', handler);
    return () => socket.off('vote:updated', handler);
  }, [socket, id]);

  const handleVote = async () => {
    if (!user) return setStatusMsg('Please log in to vote.');
    try {
      const res = await api.post(`/entries/${id}/vote`);
      setEntry((prev) => ({ ...prev, voteCount: res.data.voteCount }));
      setStatusMsg(res.data.voted ? 'Vote recorded!' : 'Vote removed.');
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Vote failed.');
    }
  };

  const handleChip = async (label) => {
    if (!user) return setStatusMsg('Please log in to give feedback.');
    try {
      const res = await api.post(`/entries/${id}/feedback-chips`, { label });
      setChipSummary(res.data.summary);
      setStatusMsg(`Added "${label}" feedback.`);
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Feedback already added.');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) return setStatusMsg('Please log in to comment.');
    if (!commentText.trim()) return;
    try {
      const res = await api.post(`/entries/${id}/comments`, {
        content: commentText,
        isAnonymousFeedback: isAnon,
      });
      setComments((prev) => [...prev, res.data.comment]);
      setCommentText('');
      setIsAnon(false);
      setEntry((prev) => ({ ...prev, commentCount: res.data.commentCount }));
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Failed to post comment.');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/entries/${id}`);
      navigate('/explore');
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Unable to delete entry.');
    }
  };

  const handleReport = async () => {
    if (!user) return setStatusMsg('Log in to report content.');
    try {
      await api.post('/admin/reports', {
        targetType: 'entry',
        targetId: id,
        reason: 'Flagged for community guidelines review',
      });
      setStatusMsg('Report submitted for moderation review.');
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Could not report.');
    }
  };

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-12 text-slate-400">Loading entry...</div>;
  if (!entry) return <div className="mx-auto max-w-4xl px-4 py-12 text-slate-400">Entry not found.</div>;

  const isOwner = user && String(user._id) === String(entry.author?._id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-violet-500/15 px-3 py-1 font-medium text-lavender">{entry.category}</span>
          {entry.author?.username && (
            <Link to={`/creator/${entry.author.username}`} className="font-semibold text-amber-300 hover:underline">
              Created by {entry.author.fullName} (@{entry.author.username})
            </Link>
          )}
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold text-white">{entry.title}</h1>
        <p className="mt-3 text-slate-300 leading-relaxed whitespace-pre-line">{entry.description}</p>

        {entry.mediaUrl && entry.mediaType === 'image' && (
          <img src={entry.mediaUrl} alt={entry.title} className="mt-6 max-h-[460px] w-full rounded-2xl object-cover border border-white/10" />
        )}
        {entry.mediaUrl && entry.mediaType === 'audio' && (
          <audio controls src={entry.mediaUrl} className="mt-6 w-full" />
        )}
        {entry.mediaUrl && entry.mediaType === 'video' && (
          <video controls src={entry.mediaUrl} className="mt-6 w-full rounded-2xl border border-white/10" />
        )}

        {entry.externalProjectUrl && (
          <a
            href={entry.externalProjectUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-200"
          >
            Visit External Project <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleVote}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
            >
              <Heart className="h-4 w-4 text-amber-300" />
              Vote ({entry.voteCount || 0})
            </button>
            <span className="inline-flex items-center gap-1 text-sm text-slate-400">
              <MessageSquare className="h-4 w-4" /> {comments.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReport}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 hover:text-amber-300"
            >
              <Flag className="h-3.5 w-3.5" /> Report
            </button>
            {(isOwner || user?.role === 'admin') && (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200 hover:bg-red-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            )}
          </div>
        </div>

        {statusMsg && <p className="mt-3 text-xs font-medium text-amber-300">{statusMsg}</p>}
      </div>

      {/* Constructive Feedback Chips + AI Assistant Summary */}
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-7">
        <h2 className="font-display text-lg font-bold text-white">Constructive Feedback Chips</h2>
        <p className="mt-1 text-xs text-lavender">{chipSummary.assistantNote}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(chipSummary.allowedChips || []).map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleChip(chip)}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-300 hover:text-amber-200"
            >
              {chip} ({chipSummary.counts?.[chip] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Comments */}
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-7">
        <h2 className="font-display text-lg font-bold text-white">Community Feedback &amp; Comments</h2>

        <form onSubmit={handleAddComment} className="mt-4 space-y-3">
          <textarea
            rows={3}
            placeholder="Share encouraging, specific feedback..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={isAnon} onChange={(e) => setIsAnon(e.target.checked)} />
              Post anonymously
            </label>
            <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500">
              Post Comment
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-slate-400">No comments yet. Start the conversation.</p>
          ) : (
            comments.map((c) => (
              <div key={c._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs font-semibold text-lavender">
                  {c.authorId?.fullName || 'Peer'} <span className="text-slate-500">@{c.authorId?.username || 'member'}</span>
                </div>
                <p className="mt-1 text-sm text-slate-200">{c.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
