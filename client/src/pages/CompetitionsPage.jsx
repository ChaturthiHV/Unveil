import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CompetitionsPage() {
  const { user } = useAuth();
  const [competitions, setCompetitions] = useState([]);
  const [myEntries, setMyEntries] = useState([]);
  const [selectedEntryByComp, setSelectedEntryByComp] = useState({});
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      const compRes = await api.get('/competitions');
      setCompetitions(compRes.data.competitions || []);
      if (user) {
        const dashRes = await api.get('/users/dashboard');
        setMyEntries((dashRes.data.entries || []).filter((e) => e.status === 'published'));
      }
    } catch (_) {}
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleRegister = async (compId) => {
    if (!user) return setMessage('Please log in to register.');
    try {
      await api.post(`/competitions/${compId}/register`);
      setMessage('Registered for competition!');
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Registration failed.');
    }
  };

  const handleSubmitEntry = async (compId) => {
    const entryId = selectedEntryByComp[compId];
    if (!entryId) return setMessage('Select one of your published entries first.');
    try {
      await api.post(`/competitions/${compId}/submit`, { entryId });
      setMessage('Entry submitted to competition!');
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Submission failed.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-white">
          <Trophy className="h-7 w-7 text-amber-300" /> Competitions &amp; Weekly Challenges
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Compete transparently with clear vote/judge weights, deadlines, and rubrics.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-xs font-medium text-amber-200">
          {message}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {competitions.map((comp) => (
          <div key={comp._id} className="rounded-2xl border border-white/10 bg-[#101224] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-violet-500/15 px-3 py-1 font-semibold text-lavender">{comp.stage}</span>
                <span className="text-slate-400">
                  Weights: {Math.round(comp.voteWeight * 100)}% Votes / {Math.round(comp.judgeWeight * 100)}% Judges
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-white">{comp.title}</h2>
              <p className="mt-1 text-xs font-medium text-amber-300">Theme: {comp.theme} • Category: {comp.category}</p>
              <p className="mt-2 text-sm text-slate-300">{comp.description}</p>
              <p className="mt-2 text-xs text-slate-400">Rules: {comp.rules}</p>
              <p className="mt-2 text-xs text-slate-400">Submissions: {comp.submissions?.length || 0}</p>
            </div>

            {user && comp.stage !== 'Completed' && (
              <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
                <button
                  type="button"
                  onClick={() => handleRegister(comp._id)}
                  className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Register
                </button>
                <div className="flex gap-2">
                  <select
                    value={selectedEntryByComp[comp._id] || ''}
                    onChange={(e) => setSelectedEntryByComp((prev) => ({ ...prev, [comp._id]: e.target.value }))}
                    className="flex-1 rounded-xl border border-white/10 bg-[#181b34] px-3 py-2 text-xs text-white"
                  >
                    <option value="">Choose published entry...</option>
                    {myEntries.map((me) => (
                      <option key={me._id} value={me._id}>{me.title} ({me.category})</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleSubmitEntry(comp._id)}
                    className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                  >
                    Submit
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
