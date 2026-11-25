import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Sparkles, Upload, LogOut, LayoutDashboard, Shield, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout, unreadCount, notifications, markNotificationsRead } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-amber-300' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070812]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-amber-400/80 text-white shadow-lg shadow-violet-600/30">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-white">UNVEIL</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>Home</NavLink>
          <NavLink to="/explore" className={navLinkClass}>Explore</NavLink>
          <NavLink to="/competitions" className={navLinkClass}>Competitions</NavLink>
          <NavLink to="/leaderboard" className={navLinkClass}>Leaderboard</NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500 transition"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    if (!notifOpen && unreadCount > 0) markNotificationsRead();
                  }}
                  className="relative rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 hover:bg-white/10"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-slate-950">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/10 bg-[#101224] p-3 shadow-2xl">
                    <div className="mb-2 flex items-center justify-between text-xs font-semibold text-lavender">
                      <span>Notifications</span>
                      <button type="button" onClick={markNotificationsRead} className="text-amber-300 hover:underline">
                        Mark read
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400">No notifications yet.</p>
                    ) : (
                      <div className="max-h-64 space-y-2 overflow-y-auto">
                        {notifications.slice(0, 8).map((n) => (
                          <Link
                            key={n._id}
                            to={n.link || '/'}
                            onClick={() => setNotifOpen(false)}
                            className="block rounded-xl bg-white/5 p-2.5 text-xs text-slate-200 hover:bg-white/10"
                          >
                            {n.message}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-lavender" />
                {user.username}
              </Link>

              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-400/20"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-200 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:opacity-95"
              >
                Join UNVEIL
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="md:hidden rounded-xl border border-white/10 p-2 text-slate-200"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#101224] px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm text-slate-200">Home</Link>
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="text-sm text-slate-200">Explore</Link>
            <Link to="/competitions" onClick={() => setMobileOpen(false)} className="text-sm text-slate-200">Competitions</Link>
            <Link to="/leaderboard" onClick={() => setMobileOpen(false)} className="text-sm text-slate-200">Leaderboard</Link>
          </div>
          <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
            {user ? (
              <>
                <Link to="/upload" onClick={() => setMobileOpen(false)} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">Upload</Link>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white">Dashboard</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg bg-amber-400/20 px-3 py-1.5 text-xs text-amber-200">Admin</Link>
                )}
                <button type="button" onClick={handleLogout} className="rounded-lg bg-red-500/20 px-3 py-1.5 text-xs text-red-200">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white">Login</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">Join UNVEIL</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
