import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Users, Shuffle } from 'lucide-react';
import api from '../api/client';
import EntryCard from '../components/entry/EntryCard';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'];
const TABS = [
  { id: 'all', label: 'All Talents' },
  { id: 'trending', label: 'Trending' },
  { id: 'new', label: 'New Talent' },
  { id: 'hidden', label: 'Hidden Gems' },
  { id: 'top', label: 'Top Entries' },
  { id: 'totd', label: 'Talent of the Day' },
];

export default function ExplorePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [type, setType] = useState(searchParams.get('type') || 'all');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [followingOnly, setFollowingOnly] = useState(false);
  const [collaboratorsOnly, setCollaboratorsOnly] = useState(false);
  const [entries, setEntries] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paramType = searchParams.get('type');
    const paramCat = searchParams.get('category');
    if (paramType) setType(paramType);
    if (paramCat) setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    async function fetchEntries() {
      setLoading(true);
      try {
        const res = await api.get('/entries', {
          params: {
            type,
            category,
            sort,
            search,
            followingOnly,
            collaboratorsOnly,
            page,
            limit: 9,
          },
        });
        setEntries(res.data.entries || []);
        setTotalPages(res.data.pagination?.totalPages || 1);
      } catch (_) {
        setEntries([]);
      } finally {
        setLoading(false);
      }
    }
    fetchEntries();
  }, [type, category, sort, search, followingOnly, collaboratorsOnly, page]);

  const handleSurpriseGem = async () => {
    try {
      const res = await api.get('/entries', { params: { type: 'hidden', limit: 20 } });
      const gems = res.data.entries || [];
      if (gems.length > 0) {
        const randomEntry = gems[Math.floor(Math.random() * gems.length)];
        navigate(`/entries/${randomEntry._id}`);
      }
    } catch (_) {}
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Explore Talents</h1>
          <p className="mt-1 text-sm text-slate-400">
            Search by skill, tag, or creator—or spin the Hidden Gem spotlight.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSurpriseGem}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-amber-300/35 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/20 transition"
        >
          <Shuffle className="h-4 w-4 text-amber-300" /> Surprise Hidden Gem
        </button>
      </div>

      {/* Discovery Shelf Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setType(t.id);
              setPage(1);
              setSearchParams({ type: t.id, category });
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              type === t.id
                ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                : 'border border-white/10 bg-[#101224] text-slate-300 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Interactive Search & Filters Bar */}
      <div className="grid gap-3 md:grid-cols-12 rounded-2xl border border-white/10 bg-[#101224] p-4">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search titles, tags, or creators..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-3 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#181b34] px-3 py-2 text-xs text-white"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="trending">Sort: Trending Score</option>
            <option value="top">Sort: Most Voted</option>
          </select>
        </div>

        <div className="md:col-span-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={collaboratorsOnly}
              onChange={(e) => {
                setCollaboratorsOnly(e.target.checked);
                setPage(1);
              }}
            />
            <Users className="h-3.5 w-3.5 text-emerald-300" /> Open to Collab
          </label>
          {user && (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={followingOnly}
                onChange={(e) => {
                  setFollowingOnly(e.target.checked);
                  setPage(1);
                }}
              />
              Following Only
            </label>
          )}
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setCategory(c);
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
              category === c
                ? 'bg-amber-300 text-slate-950 font-bold'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:border-amber-300/40'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <p className="text-sm text-slate-400">Discovering entries...</p>
      ) : entries.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#101224] p-10 text-center text-sm text-slate-400">
          No talents match those filters yet. Try clearing your search or switching categories.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {entries.map((entry) => (
            <EntryCard key={entry._id} entry={entry} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-xl border border-white/15 px-4 py-2 text-xs text-white disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 py-2 text-xs text-slate-400">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-white/15 px-4 py-2 text-xs text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
