import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Flame, Info } from 'lucide-react';
import api from '../api/client';

const CATEGORIES = ['All', 'Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'];

export default function LeaderboardPage() {
  const [mode, setMode] = useState('trending');
  const [category, setCategory] = useState('All');
  const [period, setPeriod] = useState('all-time');
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLb() {
      setLoading(true);
      try {
        const res = await api.get('/leaderboards', { params: { mode, category, period } });
        setRankings(res.data.rankings || []);
      } catch (_) {
        setRankings([]);
      } finally {
        setLoading(false);
      }
    }
    loadLb();
  }, [mode, category, period]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-white">
            <Trophy className="h-7 w-7 text-amber-300" /> Fair Leaderboards
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Transparent rankings powered by recency-weighted votes and period engagement.
          </p>
        </div>
        <Link
          to="/how-rankings-work"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-lavender hover:text-white"
        >
          <Info className="h-4 w-4 text-amber-300" /> How Rankings Work
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setMode('trending')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
            mode === 'trending' ? 'bg-violet-600 text-white' : 'bg-[#101224] text-slate-300 border border-white/10'
          }`}
        >
          <Flame className="h-3.5 w-3.5" /> Trending (Recency Weighted)
        </button>
        <button
          type="button"
          onClick={() => setMode('top')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            mode === 'top' ? 'bg-violet-600 text-white' : 'bg-[#101224] text-slate-300 border border-white/10'
          }`}
        >
          Top Entries
        </button>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#101224] px-3 py-2 text-xs text-white"
        >
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="all-time">All-Time</option>
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#101224] px-3 py-2 text-xs text-white"
        >
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#101224]">
        {loading ? (
          <p className="p-6 text-sm text-slate-400">Calculating rankings...</p>
        ) : rankings.length === 0 ? (
          <p className="p-6 text-sm text-slate-400">No entries ranked for this selection yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-3.5 px-4">Rank</th>
                <th className="py-3.5 px-4">Entry</th>
                <th className="py-3.5 px-4">Creator</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Votes</th>
                <th className="py-3.5 px-4">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rankings.map((row) => (
                <tr key={row.entry._id} className="hover:bg-white/5">
                  <td className="py-3.5 px-4 font-display font-bold text-amber-300">#{row.rank}</td>
                  <td className="py-3.5 px-4 font-semibold text-white">
                    <Link to={`/entries/${row.entry._id}`} className="hover:underline">
                      {row.entry.title}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 text-lavender">
                    {row.entry.author?.username ? (
                      <Link to={`/creator/${row.entry.author.username}`}>@{row.entry.author.username}</Link>
                    ) : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-slate-300">{row.entry.category}</td>
                  <td className="py-3.5 px-4 text-slate-200">{row.voteCount}</td>
                  <td className="py-3.5 px-4 font-semibold text-amber-200">{row.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
