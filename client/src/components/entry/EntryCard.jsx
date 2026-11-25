import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Eye, ExternalLink, Sparkles } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function EntryCard({ entry, onVoteChange }) {
  const { user, socket } = useAuth();
  const [votes, setVotes] = useState(entry.voteCount || 0);
  const [voting, setVoting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    setVotes(entry.voteCount || 0);
  }, [entry.voteCount]);

  useEffect(() => {
    if (!socket) return;
    const handler = (payload) => {
      if (String(payload.entryId) === String(entry._id)) {
        setVotes(payload.voteCount);
      }
    };
    socket.on('vote:updated', handler);
    return () => socket.off('vote:updated', handler);
  }, [socket, entry._id]);

  const handleVote = async (e) => {
    e.preventDefault();
    if (!user) {
      setFeedbackMsg('Please log in to vote.');
      return;
    }
    setVoting(true);
    setFeedbackMsg('');
    try {
      const res = await api.post(`/entries/${entry._id}/vote`);
      setVotes(res.data.voteCount);
      onVoteChange?.(entry._id, res.data.voteCount);
    } catch (err) {
      setFeedbackMsg(err.response?.data?.message || 'Unable to vote.');
    } finally {
      setVoting(false);
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101224] p-5 transition hover:-translate-y-0.5 hover:border-violet-400/40 shadow-lg shadow-black/30">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          {entry.author?.username ? (
            <Link
              to={`/creator/${entry.author.username}`}
              className="font-medium text-lavender hover:text-amber-300 transition"
            >
              @{entry.author.username}
            </Link>
          ) : (
            <span className="text-slate-400">Creator</span>
          )}
          <span className="rounded-full border border-violet-400/25 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-lavender">
            {entry.category}
          </span>
        </div>

        <Link to={`/entries/${entry._id}`} className="mt-3 block">
          <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition line-clamp-1">
            {entry.title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-300 line-clamp-2">
            {entry.description}
          </p>
        </Link>

        {entry.mediaUrl && entry.mediaType === 'image' && (
          <img
            src={entry.mediaUrl}
            alt={entry.title}
            className="mt-3.5 h-44 w-full rounded-xl object-cover border border-white/10"
          />
        )}

        {entry.externalProjectUrl && (
          <a
            href={entry.externalProjectUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs text-amber-300 hover:underline"
          >
            Open project link <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-white/10">
        {feedbackMsg && (
          <p className="mb-2 text-xs text-amber-300">{feedbackMsg}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <button
              type="button"
              disabled={voting}
              onClick={handleVote}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-semibold text-white hover:border-amber-300/50 hover:text-amber-300 transition disabled:opacity-50"
            >
              <Heart className="h-3.5 w-3.5 text-amber-300" />
              <span>{votes}</span>
            </button>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
              {entry.commentCount || 0}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-slate-400" />
              {entry.viewCount || 0}
            </span>
          </div>

          <Link
            to={`/entries/${entry._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-lavender hover:text-white"
          >
            View <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          </Link>
        </div>
      </div>
    </article>
  );
}
