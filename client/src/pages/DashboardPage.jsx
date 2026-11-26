import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Plus, ExternalLink, Pin, Send } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, setUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [bio, setBio] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [github, setGithub] = useState('');
  const [website, setWebsite] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const loadDash = async () => {
    try {
      const res = await api.get('/users/dashboard');
      setStats(res.data);
    } catch (_) {}
  };

  useEffect(() => {
    loadDash();
    if (user) {
      setBio(user.bio || '');
      setSkillsText((user.skills || []).join(', '));
      setGithub(user.portfolioLinks?.github || '');
      setWebsite(user.portfolioLinks?.website || '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/users/me', {
        bio,
        skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        portfolioLinks: { github, website },
      });
      setUser(res.data.user);
      setSavedMsg('Profile updated!');
      loadDash();
    } catch (err) {
      setSavedMsg(err.response?.data?.message || 'Update failed.');
    }
  };

  const handleTogglePin = async (entryId) => {
    const currentPinned = (user.pinnedEntries || []).map((p) => String(p._id || p));
    const exists = currentPinned.includes(String(entryId));
    const nextPinned = exists
      ? currentPinned.filter((id) => id !== String(entryId))
      : [...currentPinned, String(entryId)].slice(0, 3);
    try {
      const res = await api.patch('/users/me', { pinnedEntries: nextPinned });
      setUser(res.data.user);
      setSavedMsg(exists ? 'Unpinned from portfolio.' : 'Pinned to top of public portfolio!');
    } catch (_) {}
  };

  const handlePublishDraft = async (entryId) => {
    try {
      await api.patch(`/entries/${entryId}`, { status: 'published' });
      setSavedMsg('Draft published to stage!');
      loadDash();
    } catch (_) {}
  };

  const handleDeleteEntry = async (entryId) => {
    try {
      await api.delete(`/entries/${entryId}`);
      loadDash();
    } catch (_) {}
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-slate-300">Please log in to view your Creator Dashboard.</p>
        <Link to="/login" className="mt-4 inline-block rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white">
          Go to Login
        </Link>
      </div>
    );
  }

  const pinnedSet = new Set((user.pinnedEntries || []).map((p) => String(p._id || p)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Welcome, {user.fullName}</h1>
          <p className="text-sm text-slate-400">
            Profile completion: <span className="text-amber-300 font-semibold">{stats?.profileCompletion ?? 0}%</span> •{' '}
            <Link to={`/creator/${user.username}`} className="text-lavender hover:underline inline-flex items-center gap-1">
              Public Portfolio <ExternalLink className="h-3 w-3" />
            </Link>
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" /> New Talent Entry
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Entries', value: stats?.totalEntries ?? 0 },
          { label: 'Votes Received', value: stats?.totalVotes ?? 0 },
          { label: 'Comments', value: stats?.totalComments ?? 0 },
          { label: 'Followers', value: stats?.followersCount ?? 0 },
          { label: 'Badges', value: stats?.badgesCount ?? 0 },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-[#101224] p-5">
            <div className="font-display text-2xl font-bold text-amber-300">{k.value}</div>
            <div className="text-xs text-slate-400 mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <Award className="h-5 w-5 text-amber-300" /> Achievements &amp; Badges
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(user.badges || []).length === 0 ? (
            <span className="text-xs text-slate-400">Publish entries and participate to earn badges.</span>
          ) : (
            user.badges.map((b) => (
              <span key={b.code} className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
                {b.label}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Entries Table */}
      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6">
        <h2 className="font-display text-lg font-bold text-white mb-4">My Entries (Drafts &amp; Published)</h2>
        <div className="space-y-3">
          {(stats?.entries || []).map((e) => {
            const isPinned = pinnedSet.has(String(e._id));
            return (
              <div key={e._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                <div>
                  <Link to={`/entries/${e._id}`} className="font-semibold text-white hover:text-amber-300">
                    {e.title}
                  </Link>
                  <div className="text-xs text-slate-400">
                    {e.category} • Status: <span className="text-lavender">{e.status}</span> • Votes: {e.voteCount || 0} • Applause: {e.applauseCount || 0}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {e.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => handlePublishDraft(e._id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/30"
                    >
                      <Send className="h-3 w-3" /> Publish
                    </button>
                  )}
                  {e.status === 'published' && (
                    <button
                      type="button"
                      onClick={() => handleTogglePin(e._id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs ${
                        isPinned
                          ? 'border-amber-300/40 bg-amber-400/15 text-amber-200'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:text-white'
                      }`}
                    >
                      <Pin className="h-3 w-3" /> {isPinned ? 'Pinned' : 'Pin'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteEntry(e._id)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-200 hover:bg-red-500/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Profile Edit */}
      <form onSubmit={handleProfileSave} className="rounded-2xl border border-white/10 bg-[#101224] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">Edit Creator Profile</h2>
        <div>
          <label className="block text-xs text-slate-300">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-300">Skills (comma separated)</label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300">GitHub URL</label>
            <input
              type="url"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300">Portfolio Website</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>
        <button type="submit" className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-500">
          Save Profile
        </button>
        {savedMsg && <span className="ml-3 text-xs text-amber-300">{savedMsg}</span>}
      </form>
    </div>
  );
}
