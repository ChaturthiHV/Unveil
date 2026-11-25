import React from 'react';

export default function HowRankingsWorkPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">How Rankings Work on UNVEIL</h1>
      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6 space-y-3 text-sm text-slate-300">
        <h2 className="font-display text-lg font-bold text-amber-300">1. Recency-Weighted Trending Formula</h2>
        <p>
          Every valid vote has a recency weight of <code className="text-lavender">1 / (1 + age_in_days)</code> measured in UTC. Fresh engagement surfaces rising entries without locking top spots forever.
        </p>
      </div>
      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6 space-y-3 text-sm text-slate-300">
        <h2 className="font-display text-lg font-bold text-amber-300">2. Competition Scoring Formula</h2>
        <p>
          Competition final scores combine normalized community vote share (0–100) and normalized judge rubric scores (0–100):
        </p>
        <p className="font-mono text-xs text-lavender">
          Final Score = (Vote Share × Vote Weight) + (Judge Average × Judge Weight)
        </p>
      </div>
      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6 space-y-3 text-sm text-slate-300">
        <h2 className="font-display text-lg font-bold text-amber-300">3. Anti-Abuse &amp; Beginner Discovery</h2>
        <p>
          One vote per user per entry is enforced at the MongoDB index level, self-voting is blocked, rapid burst voting is audited, and New Talent / Hidden Gem shelves prioritize low-vote or newly created work.
        </p>
      </div>
    </div>
  );
}
