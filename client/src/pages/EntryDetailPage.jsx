import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart, MessageSquare, Flag, Trash2, Flame, Clock, Edit3, Users, Sparkles, Check, X,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import MediaEmbedPlayer from '../components/entry/MediaEmbedPlayer';

const FEEDBACK_TYPES = [
  { id: 'praise', label: 'Praise', color: 'text-amber-300 border-amber-300/30 bg-amber-400/10' },
  { id: 'critique', label: 'Constructive Tip', color: 'text-violet-300 border-violet-400/30 bg-violet-500/10' },
  { id: 'question', label: 'Question', color: 'text-sky-300 border-sky-400/30 bg-sky-500/10' },
  { id: 'collab', label: 'Collab Pitch', color: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10' },
];

function formatSeconds(sec) {
  if (sec === null || sec === undefined) return null;
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function EntryDetailPage() {
  const { id } = useParams();
  const { user, socket } = useAuth();
  const navigate = useNavigate();
  const mediaRef = useRef(null);

  const [entry, setEntry] = useState(null);
  const [comments, setComments] = useState([]);
  const [chipSummary, setChipSummary] = useState({ counts: {}, assistantNote: '', allowedChips: [] });
  const [commentText, setCommentText] = useState('');
  const [feedbackCategory, setFeedbackCategory] = useState('praise');
  const [timestampInput, setTimestampInput] = useState('');
  const [isAnon, setIsAnon] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Inline edit state for creator
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCollab, setEditCollab] = useState(false);

  const loadAll = async () => {
    try {
      const [eRes, cRes, fRes] = await Promise.all([
        api.get(`/entries/${id}`),
        api.get(`/entries/${id}/comments`),
        api.get(`/entries/${id}/feedback-chips`),
      ]);
      const fetched = eRes.data.entry;
      setEntry(fetched);
      setEditTitle(fetched.title);
      setEditDesc(fetched.description);
      setEditCollab(Boolean(fetched.openToCollaborators));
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
    const voteHandler = (payload) => {
      if (String(payload.entryId) === String(id)) {
        setEntry((prev) => (prev ? { ...prev, voteCount: payload.voteCount } : prev));
      }
    };
    const applauseHandler = (payload) => {
      if (String(payload.entryId) === String(id)) {
        setEntry((prev) => (prev ? { ...prev, applauseCount: payload.applauseCount } : prev));
      }
    };
    socket.on('vote:updated', voteHandler);
    socket.on('applause:burst', applauseHandler);
    return () => {
      socket.off('vote:updated', voteHandler);
      socket.off('applause:burst', applauseHandler);
    };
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

  const handleApplause = async () => {
    setEntry((prev) => (prev ? { ...prev, applauseCount: (prev.applauseCount || 0) + 1 } : prev));
    try {
      const res = await api.post(`/entries/${id}/applause`, { count: 1 });
      setEntry((prev) => (prev ? { ...prev, applauseCount: res.data.applauseCount } : prev));
    } catch (_) {}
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

  const captureCurrentTimestamp = () => {
    if (mediaRef.current && !Number.isNaN(mediaRef.current.currentTime)) {
      setTimestampInput(String(Math.floor(mediaRef.current.currentTime)));
    }
  };

  const seekToTimestamp = (sec) => {
    if (mediaRef.current && typeof sec === 'number') {
      mediaRef.current.currentTime = sec;
      mediaRef.current.play?.().catch(() => {});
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
        feedbackCategory,
        timestampSec: timestampInput !== '' ? Number(timestampInput) : null,
      });
      setComments((prev) => [...prev, res.data.comment]);
      setCommentText('');
      setTimestampInput('');
      setIsAnon(false);
      setEntry((prev) => ({ ...prev, commentCount: res.data.commentCount }));
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Failed to post comment.');
    }
  };

  const handleSaveEdit = async () => {
    try {
      const res = await api.patch(`/entries/${id}`, {
        title: editTitle,
        description: editDesc,
        openToCollaborators: editCollab,
      });
      setEntry((prev) => ({ ...prev, ...res.data.entry }));
      setEditing(false);
      setStatusMsg('Entry updated!');
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Update failed.');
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
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-7 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-violet-500/15 px-3 py-1 font-medium text-lavender">{entry.category}</span>
            {entry.openToCollaborators && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-300">
                <Users className="h-3.5 w-3.5" /> Open to Collaborators
              </span>
            )}
          </div>
          {entry.author?.username && (
            <Link to={`/creator/${entry.author.username}`} className="font-semibold text-amber-300 hover:underline">
              Created by {entry.author.fullName} (@{entry.author.username})
            </Link>
          )}
        </div>

        {editing ? (
          <div className="mt-4 space-y-3 rounded-2xl border border-violet-400/30 bg-white/5 p-4">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0a0c1a] px-3 py-2 text-base font-bold text-white"
            />
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0a0c1a] px-3 py-2 text-sm text-white"
            />
            <label className="flex items-center gap-2 text-xs text-emerald-200">
              <input type="checkbox" checked={editCollab} onChange={(e) => setEditCollab(e.target.checked)} />
              Open to Collaborators
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSaveEdit}
                className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                <Check className="h-3.5 w-3.5" /> Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-4 py-1.5 text-xs text-slate-300"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="mt-4 font-display text-3xl font-bold text-white">{entry.title}</h1>
            <p className="mt-3 text-slate-300 leading-relaxed whitespace-pre-line">{entry.description}</p>
            {entry.openToCollaborators && entry.collaborationNote && (
              <div className="mt-3 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
                <strong>Collaboration Note:</strong> {entry.collaborationNote}
              </div>
            )}
          </>
        )}

        <div className="mt-6">
          <MediaEmbedPlayer entry={entry} mediaRef={mediaRef} />
        </div>

        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleVote}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 transition"
            >
              <Heart className="h-4 w-4 text-amber-300" />
              Vote ({entry.voteCount || 0})
            </button>
            <button
              type="button"
              onClick={handleApplause}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/20 transition"
            >
              <Flame className="h-4 w-4 text-amber-300" />
              Applause ({entry.applauseCount || 0})
            </button>
            <span className="inline-flex items-center gap-1 text-sm text-slate-400">
              <MessageSquare className="h-4 w-4" /> {comments.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isOwner && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs text-lavender hover:text-white"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
            )}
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

      {/* Constructive Feedback Chips */}
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-7">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <Sparkles className="h-4 w-4 text-amber-300" /> One-Tap Constructive Feedback Chips
        </h2>
        <p className="mt-1 text-xs text-lavender">{chipSummary.assistantNote}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(chipSummary.allowedChips || []).map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleChip(chip)}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-300 hover:text-amber-200 transition"
            >
              {chip} ({chipSummary.counts?.[chip] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Timestamped & Categorized Comments */}
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-7">
        <h2 className="font-display text-lg font-bold text-white">Timestamped Critique &amp; Discussion</h2>

        <form onSubmit={handleAddComment} className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {FEEDBACK_TYPES.map((ft) => (
              <button
                key={ft.id}
                type="button"
                onClick={() => setFeedbackCategory(ft.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  feedbackCategory === ft.id ? ft.color : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                {ft.label}
              </button>
            ))}

            {(entry.mediaType === 'audio' || entry.mediaType === 'video') && (
              <div className="ml-auto flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  placeholder="Sec (e.g. 42)"
                  value={timestampInput}
                  onChange={(e) => setTimestampInput(e.target.value)}
                  className="w-28 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={captureCurrentTimestamp}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-300/30 bg-amber-400/10 px-2.5 py-1 text-xs text-amber-200 hover:bg-amber-400/20"
                >
                  <Clock className="h-3 w-3" /> Stamp Now
                </button>
              </div>
            )}
          </div>

          <textarea
            rows={3}
            placeholder="Share specific praise, a constructive tip, or a collaboration pitch..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white focus:border-violet-400 focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={isAnon} onChange={(e) => setIsAnon(e.target.checked)} />
              Post anonymously
            </label>
            <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500">
              Post Feedback
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-slate-400">No comments yet. Be the first to leave constructive feedback.</p>
          ) : (
            comments.map((c) => {
              const badgeMeta = FEEDBACK_TYPES.find((f) => f.id === c.feedbackCategory) || FEEDBACK_TYPES[0];
              return (
                <div key={c._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-lavender">
                      {c.authorId?.fullName || 'Peer'} <span className="text-slate-500">@{c.authorId?.username || 'member'}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {c.timestampSec !== null && c.timestampSec !== undefined && (
                        <button
                          type="button"
                          onClick={() => seekToTimestamp(c.timestampSec)}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 font-mono text-[11px] text-amber-300 hover:bg-amber-400/25"
                        >
                          <Clock className="h-3 w-3" /> {formatSeconds(c.timestampSec)}
                        </button>
                      )}
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeMeta.color}`}>
                        {badgeMeta.label}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-200">{c.content}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
