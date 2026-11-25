import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, TrendingUp, Sprout, Gem, Award, Trophy, Upload, Search, MessageSquare, ArrowRight,
} from 'lucide-react';
import api from '../api/client';
import CurtainSpotlightReveal from '../components/unveil/CurtainSpotlightReveal';
import EntryCard from '../components/entry/EntryCard';

const CATEGORIES = [
  'Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other',
];

export default function HomePage() {
  const [stats, setStats] = useState({ totalCreators: 0, publishedEntries: 0, totalVotes: 0, totalCompetitions: 0 });
  const [trending, setTrending] = useState([]);
  const [newTalent, setNewTalent] = useState([]);
  const [hiddenGems, setHiddenGems] = useState([]);
  const [totd, setTotd] = useState(null);
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHome() {
      try {
        const [statsRes, trendRes, newRes, gemRes, totdRes, compRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/entries?type=trending&limit=3'),
          api.get('/entries?type=new&limit=3'),
          api.get('/entries?type=hidden&limit=3'),
          api.get('/entries?type=totd&limit=1'),
          api.get('/competitions'),
        ]);
        setStats(statsRes.data);
        setTrending(trendRes.data.entries || []);
        setNewTalent(newRes.data.entries || []);
        setHiddenGems(gemRes.data.entries || []);
        setTotd((totdRes.data.entries || [])[0] || null);
        setCompetitions((compRes.data.competitions || []).slice(0, 3));
      } catch (_) {
        // Handled gracefully with empty sections
      } finally {
        setLoading(false);
      }
    }
    loadHome();
  }, []);

  return (
    <div className="min-h-screen">
      <CurtainSpotlightReveal />

      {/* Hero Section */}
      <section className="relative overflow-hidden spotlight-radial border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Every Talent Has a Story. It&apos;s Time to Unveil Yours.
            </div>
            <h1 className="mt-5 font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
              Your Talent Deserves the Spotlight.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              UNVEIL gives beginners, students, artists, musicians, dancers, coders, and writers a fair stage to be seen—without needing followers or an existing audience first.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 hover:opacity-95"
              >
                Explore Talents <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/10 px-6 py-3 text-sm font-semibold text-amber-200 hover:bg-amber-400/20"
              >
                Showcase Your Talent
              </Link>
            </div>
          </div>

          {/* Talent of the Day */}
          {totd && (
            <div className="mt-12 rounded-2xl border border-amber-300/30 bg-[#101224]/90 p-6 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                    <Award className="h-4 w-4" /> Talent of the Day
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-white">{totd.title}</h2>
                  <p className="mt-1 text-sm text-slate-300">{totd.description}</p>
                </div>
                <Link
                  to={`/entries/${totd._id}`}
                  className="shrink-0 rounded-xl bg-amber-300 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-200"
                >
                  Inspect Entry
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-16">
        {/* Trending */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
              <TrendingUp className="h-5 w-5 text-amber-300" /> Trending Talents
            </h2>
            <Link to="/explore?type=trending" className="text-sm font-medium text-lavender hover:text-white">
              See all →
            </Link>
          </div>
          {loading ? (
            <p className="text-sm text-slate-400">Loading trending talents...</p>
          ) : trending.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-[#101224] p-6 text-sm text-slate-400">
              No trending entries yet. Be the first to publish!
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {trending.map((e) => <EntryCard key={e._id} entry={e} />)}
            </div>
          )}
        </section>

        {/* New Talent */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
              <Sprout className="h-5 w-5 text-emerald-300" /> New Talent
            </h2>
            <Link to="/explore?type=new" className="text-sm font-medium text-lavender hover:text-white">
              See all →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {newTalent.map((e) => <EntryCard key={e._id} entry={e} />)}
          </div>
        </section>

        {/* Hidden Gems */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
              <Gem className="h-5 w-5 text-violet-300" /> Hidden Gems
            </h2>
            <Link to="/explore?type=hidden" className="text-sm font-medium text-lavender hover:text-white">
              See all →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {hiddenGems.map((e) => <EntryCard key={e._id} entry={e} />)}
          </div>
        </section>

        {/* Browse Categories */}
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-6">Browse Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/explore?category=${encodeURIComponent(cat)}`}
                className="rounded-2xl border border-white/10 bg-[#101224] p-4 text-center font-semibold text-white hover:border-violet-400/50 hover:bg-violet-500/10 transition"
              >
                {cat}
              </Link>
            ))}
          </div>
        </section>

        {/* Upcoming / Active Competitions */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
              <Trophy className="h-5 w-5 text-amber-300" /> Open &amp; Upcoming Competitions
            </h2>
            <Link to="/competitions" className="text-sm font-medium text-lavender hover:text-white">
              All competitions →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {competitions.map((c) => (
              <div key={c._id} className="rounded-2xl border border-white/10 bg-[#101224] p-5">
                <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-lavender">
                  {c.stage}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-white">{c.title}</h3>
                <p className="mt-1 text-sm text-slate-300 line-clamp-2">{c.description}</p>
                <Link to="/competitions" className="mt-4 inline-block text-xs font-semibold text-amber-300 hover:underline">
                  View details →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* How UNVEIL Works */}
        <section className="rounded-3xl border border-white/10 bg-[#101224] p-8">
          <h2 className="font-display text-2xl font-bold text-white mb-6">How UNVEIL Works</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Upload, title: '1. Upload', desc: 'Share audio, visuals, code, writing, or project links.' },
              { icon: Search, title: '2. Get Discovered', desc: 'Dedicated New Talent & Hidden Gem shelves surface fresh work.' },
              { icon: MessageSquare, title: '3. Receive Feedback', desc: 'Earn constructive comments and quick feedback chips.' },
              { icon: Award, title: '4. Get Recognized', desc: 'Climb fair leaderboards, earn badges, and win challenges.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <Icon className="h-6 w-6 text-amber-300" />
                <h3 className="mt-3 font-display text-base font-bold text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Database Statistics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Creators', value: stats.totalCreators },
            { label: 'Published Entries', value: stats.publishedEntries },
            { label: 'Community Votes', value: stats.totalVotes },
            { label: 'Competitions', value: stats.totalCompetitions },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-[#101224] p-6 text-center">
              <div className="font-display text-3xl font-extrabold text-amber-300">{item.value}</div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">{item.label}</div>
            </div>
          ))}
        </section>

        {/* Final CTA */}
        <section className="rounded-3xl border border-violet-400/30 bg-gradient-to-r from-violet-950/80 via-[#181235] to-amber-950/40 p-8 sm:p-12 text-center">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            Your spotlight is waiting. Unveil your talent today.
          </h2>
          <div className="mt-6 flex justify-center gap-4">
            <Link to="/signup" className="rounded-xl bg-amber-300 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-200">
              Create Creator Account
            </Link>
            <Link to="/explore" className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15">
              Browse Showcase
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
