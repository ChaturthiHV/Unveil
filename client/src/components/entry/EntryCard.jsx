import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Sparkles, Users, Flame } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import MediaEmbedPlayer from './MediaEmbedPlayer';

export default function EntryCard({ entry, onVoteChange }) {
  const { user, socket } = useAuth();
  const [votes, setVotes] = useState(entry.voteCount || 0);
  const [applause, setApplause] = useState(entry.applauseCount || 0);
  const [voting, setVoting] = useState(false);
  const [clapping, setClapping] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    setVotes(entry.voteCount || 0);
    setApplause(entry.applauseCount || 0);
  }, [entry.voteCount, entry.applauseCount]);

  useEffect(() => {
    if (!socket) return;
    const voteHandler = (payload) => {
      if (String(payload.entryId) === String(entry._id)) setVotes(payload.voteCount);
    };
    const applauseHandler = (payload) => {
      if (String(payload.entryId) === String(entry._id)) setApplause(payload.applauseCount);
    };
    socket.on('vote:updated', voteHandler);
    socket.on('applause:burst', applauseHandler);
    return () => {
      socket.off('vote:updated', voteHandler);
      socket.off('applause:burst', applauseHandler);
    };
  }, [socket, entry._id]);

  const handleVote = async (e) => {
    e.preventDefault();
    if (!user) {
      setFeedbackMsg('Log in to vote');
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

  const handleApplause = async (e) => {
    e.preventDefault();
    setClapping(true);
    setApplause((c) => c + 1);
    setTimeout(() => setClapping(false), 300);
    try {
      const res = await api.post(`/entries/${entry._id}/applause`, { count: 1 });
      setApplause(res.data.applauseCount);
    } catch (_) {}
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-b from-[#13162d] to-[#0d0f20] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:shadow-[0_14px_40px_rgba(124,58,237,0.22)]">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          {entry.author?.username ? (
            <Link
              to={`/creator/${entry.author.username}`}
              className="font-semibold text-lavender hover:text-amber-300 transition"
            >
              @{entry.author.username}
            </Link>
          ) : (
            <span className="text-slate-400">Creator</span>
          )}
          <div className="flex items-center gap-1.5">
            {entry.openToCollaborators && (
              <span
                title="Open to Collaborators"
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300"
              >
                <Users className="h-3 w-3" /> Collab
              </span>
            )}
            <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-medium text-lavender">
              {entry.category}
            </span>
          </div>
        </div>

        {(entry.mediaUrl || entry.externalProjectUrl) && (
          <div className="mt-3">
            <MediaEmbedPlayer entry={entry} compact />
          </div>
        )}

        <Link to={`/entries/${entry._id}`} className="mt-3.5 block">
          <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition line-clamp-1">
            {entry.title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-300/90 line-clamp-2 leading-relaxed">
            {entry.description}
          </p>
        </Link>

        {entry.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {entry.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-400"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 pt-3.5 border-t border-white/10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleVote}
              disabled={voting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/30 bg-violet-600/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-600 transition"
            >
              <Heart className="h-3.5 w-3.5 text-amber-300" />
              <span>{votes}</span>
            </button>

            <button
              type="button"
              onClick={handleApplause}
              title="Send live stage applause"
              className={`inline-flex items-center gap-1 rounded-xl border border-amber-300/25 bg-amber-400/10 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/20 transition ${
                clapping ? 'scale-110' : ''
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-300" />
              <span>{applause}</span>
            </button>
          </div>

          <Link
            to={`/entries/${entry._id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-amber-300 transition"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{entry.commentCount || 0}</span>
            <Sparkles className="ml-1 h-3.5 w-3.5 text-amber-300/80" />
          </Link>
        </div>

        {feedbackMsg && (
          <p className="mt-2 text-[11px] font-medium text-amber-300">{feedbackMsg}</p>
        )}
      </div>
    </article>
  );
}
