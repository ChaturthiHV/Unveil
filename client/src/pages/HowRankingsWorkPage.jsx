import React, { useState } from 'react';
import { Sliders } from 'lucide-react';

export default function HowRankingsWorkPage() {
  const [ageDays, setAgeDays] = useState(2);
  const [entryVotes, setEntryVotes] = useState(18);
  const [totalCompVotes, setTotalCompVotes] = useState(60);
  const [judgeScore, setJudgeScore] = useState(8.5);
  const [voteWeight, setVoteWeight] = useState(0.4);

  const voteRecencyWeight = 1 / (1 + Number(ageDays));
  const judgeWeight = Number((1 - voteWeight).toFixed(2));
  const voteShare = totalCompVotes > 0 ? (entryVotes / totalCompVotes) * 100 : 0;
  const judgePct = (judgeScore / 10) * 100;
  const finalCompScore = voteShare * voteWeight + judgePct * judgeWeight;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">How Rankings Work on UNVEIL</h1>
        <p className="mt-1 text-sm text-slate-400">
          Every formula on UNVEIL is public and interactive—test how votes and judge rubrics combine below.
        </p>
      </div>

      {/* Interactive Formula Playground */}
      <div className="rounded-3xl border border-amber-300/30 bg-[#101224] p-7 space-y-6 shadow-xl">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-amber-300">
          <Sliders className="h-5 w-5" /> Interactive Score Simulator
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-lavender">
              Trending Vote Weight
            </div>
            <label className="block text-xs text-slate-300">
              Vote Age: <strong className="text-white">{ageDays} days</strong>
              <input
                type="range"
                min="0"
                max="30"
                value={ageDays}
                onChange={(e) => setAgeDays(Number(e.target.value))}
                className="mt-2 w-full accent-violet-500"
              />
            </label>
            <div className="rounded-xl bg-black/30 p-3 text-xs text-slate-300">
              Weight = 1 / (1 + {ageDays}) ={' '}
              <span className="font-mono text-base font-bold text-amber-300">
                {voteRecencyWeight.toFixed(3)}
              </span>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-lavender">
              Competition Final Score
            </div>
            <label className="block text-xs text-slate-300">
              Entry Votes: <strong className="text-white">{entryVotes}</strong> / {totalCompVotes} total
              <input
                type="range"
                min="0"
                max={totalCompVotes}
                value={entryVotes}
                onChange={(e) => setEntryVotes(Number(e.target.value))}
                className="mt-1 w-full accent-violet-500"
              />
            </label>
            <label className="block text-xs text-slate-300">
              Judge Rubric Average: <strong className="text-white">{judgeScore} / 10</strong>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={judgeScore}
                onChange={(e) => setJudgeScore(Number(e.target.value))}
                className="mt-1 w-full accent-amber-400"
              />
            </label>
            <label className="block text-xs text-slate-300">
              Vote vs Judge Split: <strong className="text-white">{Math.round(voteWeight * 100)}% / {Math.round(judgeWeight * 100)}%</strong>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.1"
                value={voteWeight}
                onChange={(e) => setVoteWeight(Number(e.target.value))}
                className="mt-1 w-full accent-violet-500"
              />
            </label>
            <div className="rounded-xl bg-black/30 p-3 text-xs text-slate-300">
              Final Score ={' '}
              <span className="font-mono text-base font-bold text-emerald-300">
                {finalCompScore.toFixed(2)} / 100
              </span>
            </div>
          </div>
        </div>
      </div>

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
