import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { UserPlus, UserCheck } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import EntryCard from '../components/entry/EntryCard';

export default function CreatorPortfolioPage() {
  const { username } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [following, setFollowing] = useState(false);

  const loadProfile = async () => {
    try {
      const res = await api.get(`/users/${username}`);
      setData(res.data);
      if (user && res.data.creator?.followers) {
        setFollowing(res.data.creator.followers.includes(user._id));
      }
    } catch (_) {}
  };

  useEffect(() => {
    loadProfile();
  }, [username, user]);

  const handleFollow = async () => {
    if (!user || !data?.creator?._id) return;
    const res = await api.post(`/users/${data.creator._id}/follow`);
    setFollowing(res.data.following);
    loadProfile();
  };

  if (!data) return <div className="mx-auto max-w-6xl px-4 py-12 text-slate-400">Loading creator portfolio...</div>;

  const { creator, entries, stats } = data;
  const isSelf = user && String(user._id) === String(creator._id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">{creator.fullName}</h1>
            <p className="text-sm text-lavender">@{creator.username}</p>
            <p className="mt-3 max-w-2xl text-sm text-slate-300">{creator.bio || 'Sharing craft on UNVEIL.'}</p>
          </div>
          {!isSelf && user && (
            <button
              type="button"
              onClick={handleFollow}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              {following ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {following ? 'Following' : 'Follow Creator'}
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-6 text-xs text-slate-300">
          <span><strong className="text-amber-300">{stats.publishedCount}</strong> Entries</span>
          <span><strong className="text-amber-300">{stats.totalVotes}</strong> Total Votes</span>
          <span><strong className="text-amber-300">{stats.followersCount}</strong> Followers</span>
          <span><strong className="text-amber-300">{stats.followingCount}</strong> Following</span>
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold text-white mb-4">Published Showcase</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {(entries || []).map((e) => <EntryCard key={e._id} entry={e} />)}
        </div>
      </div>
    </div>
  );
}
