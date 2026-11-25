import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const [type, setType] = useState(searchParams.get('type') || 'all');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [followingOnly, setFollowingOnly] = useState(false);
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
  }, [type, category, sort, search, followingOnly, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Explore Talents</h1>
          <p className="mt-1 text-sm text-slate-400">
            Discover rising creators, recent uploads, and underrated hidden gems.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, creator, tag..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              className="rounded-xl border border-white/10 bg-[#101224] pl-9 pr-3.5 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#101224] px-3 py-2 text-sm text-white"
          >
            <option value="newest">Newest</option>
            <option value="trending">Trending Score</option>
            <option value="top">Most Votes</option>
          </select>

          {user && (
            <button
              type="button"
              onClick={() => setFollowingOnly((f) => !f)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                followingOnly ? 'border-amber-300 bg-amber-300/20 text-amber-200' : 'border-white/10 bg-[#101224] text-slate-300'
              }`}
            >
              Following Feed
            </button>
          )}
        </div>
      </div>

      {/* Discovery Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setType(t.id);
              setPage(1);
              setSearchParams(t.id === 'all' ? {} : { type: t.id });
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              type === t.id ? 'bg-violet-600 text-white' : 'bg-[#101224] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Category Pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategory(cat);
              setPage(1);
            }}
            className={`rounded-full px-3 py-1 text-xs font-medium border ${
              category === cat ? 'border-amber-300 bg-amber-300/15 text-amber-200' : 'border-white/10 bg-white/5 text-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-56 animate-pulse rounded-2xl border border-white/10 bg-[#101224]" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#101224] p-10 text-center text-sm text-slate-400">
            No talent entries matched your filters.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {entries.map((entry) => (
              <EntryCard key={entry._id} entry={entry} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-white/10 bg-[#101224] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-400">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-xl border border-white/10 bg-[#101224] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
