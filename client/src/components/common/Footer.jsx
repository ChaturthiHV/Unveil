import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#070812]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-300" />
              <span className="font-display text-lg font-bold text-white">UNVEIL</span>
            </div>
            <p className="mt-1.5 text-sm text-slate-400">
              Talent deserves recognition, not just popularity.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-300">
            <Link to="/how-rankings-work" className="hover:text-amber-300 transition">How Rankings Work</Link>
            <Link to="/explore" className="hover:text-amber-300 transition">Guidelines</Link>
            <Link to="/competitions" className="hover:text-amber-300 transition">About</Link>
            <Link to="/signup" className="hover:text-amber-300 transition">Contact</Link>
            <Link to="/how-rankings-work" className="hover:text-amber-300 transition">Privacy Policy</Link>
            <Link to="/how-rankings-work" className="hover:text-amber-300 transition">Terms</Link>
          </div>
        </div>
        <p className="mt-8 text-xs text-slate-500">
          Built with care by Chaturthi H V, Drishti Hegde, Disha G &amp; Anagha Bhat.
        </p>
      </div>
    </footer>
  );
}
