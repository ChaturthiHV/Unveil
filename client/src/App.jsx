import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import HomePage from './pages/HomePage';
import { LoginPage, SignupPage } from './pages/AuthPages';
import ExplorePage from './pages/ExplorePage';
import UploadEntryPage from './pages/UploadEntryPage';
import EntryDetailPage from './pages/EntryDetailPage';
import LeaderboardPage from './pages/LeaderboardPage';
import HowRankingsWorkPage from './pages/HowRankingsWorkPage';
import CompetitionsPage from './pages/CompetitionsPage';
import DashboardPage from './pages/DashboardPage';
import CreatorPortfolioPage from './pages/CreatorPortfolioPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-[#070812] text-[#F5F4FF]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/upload" element={<UploadEntryPage />} />
              <Route path="/entries/:id" element={<EntryDetailPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/how-rankings-work" element={<HowRankingsWorkPage />} />
              <Route path="/competitions" element={<CompetitionsPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/creator/:username" element={<CreatorPortfolioPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
