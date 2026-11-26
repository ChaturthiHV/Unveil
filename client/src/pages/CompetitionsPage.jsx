import React, { useEffect, useState } from 'react';
import { Trophy, Plus, Award, CheckCircle2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'];

export default function CompetitionsPage() {
  const { user } = useAuth();
  const [competitions, setCompetitions] = useState([]);
  const [myEntries, setMyEntries] = useState([]);
  const [selectedEntryByComp, setSelectedEntryByComp] = useState({});
  const [judgeScores, setJudgeScores] = useState({});
  const [message, setMessage] = useState('');

  // Create competition form state (Admin / Organizer)
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [theme, setTheme] = useState('');
  const [category, setCategory] = useState('All');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState('');
  const [voteWeight, setVoteWeight] = useState(0.4);
  const [judgeWeight, setJudgeWeight] = useState(0.6);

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

  const handleCreateCompetition = async (e) => {
    e.preventDefault();
    try {
      const now = Date.now();
      await api.post('/competitions', {
        title,
        theme,
        category,
        description,
        rules,
        stage: 'Open',
        voteWeight: Number(voteWeight),
        judgeWeight: Number(judgeWeight),
        registrationDeadline: new Date(now + 7 * 86400000).toISOString(),
        submissionDeadline: new Date(now + 14 * 86400000).toISOString(),
      });
      setMessage('New competition launched!');
      setShowCreate(false);
      setTitle('');
      setTheme('');
      setDescription('');
      setRules('');
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not create competition.');
    }
  };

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

  const handleScoreSubmission = async (compId, entryId) => {
    const val = judgeScores[`${compId}_${entryId}`];
    if (val === undefined || val === '') return setMessage('Enter a judge score (0-10).');
    try {
      await api.post(`/competitions/${compId}/score`, { entryId, rubricScore: Number(val) });
      setMessage('Judge rubric score saved!');
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Scoring failed.');
    }
  };

  const handleFinalize = async (compId) => {
    try {
      await api.post(`/competitions/${compId}/finalize`);
      setMessage('Competition finalized and winners crowned!');
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Finalize failed.');
    }
  };

  const canManage = user && ['admin', 'organizer'].includes(user.role);
  const canJudge = user && ['admin', 'organizer', 'judge'].includes(user.role);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-white">
            <Trophy className="h-7 w-7 text-amber-300" /> Competitions &amp; Weekly Challenges
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Compete transparently with clear vote/judge weights, deadlines, and rubrics.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setShowCreate((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Plus className="h-4 w-4" /> {showCreate ? 'Close Builder' : 'Launch Competition'}
          </button>
        )}
      </div>

      {message && (
        <div className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-xs font-medium text-amber-200">
          {message}
        </div>
      )}

      {showCreate && canManage && (
        <form onSubmit={handleCreateCompetition} className="rounded-3xl border border-violet-400/30 bg-[#101224] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">Create New Challenge</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Competition Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              required
              placeholder="Theme (e.g. Monsoon Melodies)"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#181b34] px-3.5 py-2 text-xs text-white"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white"
          />
          <textarea
            rows={2}
            required
            placeholder="Rules & Judging Rubric..."
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white"
          />
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <label>
              Vote Weight:
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={voteWeight}
                onChange={(e) => {
                  const vw = Number(e.target.value);
                  setVoteWeight(vw);
                  setJudgeWeight(Number((1 - vw).toFixed(1)));
                }}
                className="ml-2 w-16 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-white"
              />
            </label>
            <label>
              Judge Weight:
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={judgeWeight}
                readOnly
                className="ml-2 w-16 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-slate-400"
              />
            </label>
            <button type="submit" className="ml-auto rounded-xl bg-amber-300 px-5 py-2 text-xs font-bold text-slate-950">
              Publish Challenge
            </button>
          </div>
        </form>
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

              {/* Live Standings / Submissions */}
              {comp.submissions?.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                  <div className="text-xs font-semibold text-white">Submitted Entries ({comp.submissions.length})</div>
                  {comp.submissions.map((sub) => {
                    const eId = sub.entryId?._id || sub.entryId;
                    return (
                      <div key={String(eId)} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs">
                        <div>
                          <span className="font-semibold text-white">{sub.entryId?.title || 'Entry'}</span>{' '}
                          <span className="text-slate-400">by @{sub.creatorId?.username || 'creator'}</span>
                          <div className="text-[11px] text-lavender">
                            Votes: {sub.entryId?.voteCount ?? 0} • Judge Avg: {sub.judgeAverage ?? 0}/10
                            {sub.finalScore > 0 && ` • Final: ${sub.finalScore}`}
                          </div>
                        </div>

                        {canJudge && comp.stage !== 'Completed' && (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              max="10"
                              step="0.5"
                              placeholder="0-10"
                              value={judgeScores[`${comp._id}_${eId}`] ?? ''}
                              onChange={(e) =>
                                setJudgeScores((prev) => ({ ...prev, [`${comp._id}_${eId}`]: e.target.value }))
                              }
                              className="w-16 rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleScoreSubmission(comp._id, eId)}
                              className="rounded-lg bg-amber-300 px-2.5 py-1 text-[11px] font-bold text-slate-950"
                            >
                              Score
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Winners Podium */}
              {comp.winners?.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-300/30 bg-amber-400/10 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <Award className="h-4 w-4" /> Official Winners
                  </div>
                  {comp.winners.map((w) => (
                    <div key={w.rank} className="text-xs text-white">
                      #{w.rank} — {w.entryId?.title} (@{w.creatorId?.username}) • Score: {w.finalScore} • Cert: <span className="font-mono text-amber-200">{w.certificateCode}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {user && comp.stage !== 'Completed' && (
              <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleRegister(comp._id)}
                    className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Register
                  </button>
                  {canManage && comp.submissions?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleFinalize(comp._id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-300/40 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/20"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Finalize &amp; Crown Winners
                    </button>
                  )}
                </div>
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
