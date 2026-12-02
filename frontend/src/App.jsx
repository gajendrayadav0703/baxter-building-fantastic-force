import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Lenis from 'lenis';
import CommandShell from './components/layout/CommandShell';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import HeroDashboardPage from './pages/HeroDashboardPage';
import HeroNetworkPage from './pages/HeroNetworkPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MissionControlPage from './pages/MissionControlPage';
import MissionDetailPage from './pages/MissionDetailPage';
import OperatorSurveillancePage from './pages/OperatorSurveillancePage';
import RegisterPage from './pages/RegisterPage';
import SignalHubPage from './pages/SignalHubPage';
import ThreatIntelligencePage from './pages/ThreatIntelligencePage';
import VanguardLeaderboardPage from './pages/VanguardLeaderboardPage';

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);
  return (
    <BrowserRouter>
      <AuthProvider>
        <CommandShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/hero-dashboard"
              element={
                <ProtectedRoute allowedRoles={['hero', 'commander']}>
                  <HeroDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/operator-dashboard"
              element={
                <ProtectedRoute allowedRoles={['operator', 'commander']}>
                  <OperatorSurveillancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hero-network"
              element={
                <ProtectedRoute>
                  <HeroNetworkPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mission-control"
              element={
                <ProtectedRoute allowedRoles={['commander', 'operator']}>
                  <MissionControlPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/missions/:id"
              element={
                <ProtectedRoute>
                  <MissionDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/threat-intelligence"
              element={
                <ProtectedRoute allowedRoles={['commander', 'operator']}>
                  <ThreatIntelligencePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vanguard-leaderboard"
              element={
                <ProtectedRoute>
                  <VanguardLeaderboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/signal-hub"
              element={
                <ProtectedRoute allowedRoles={['commander', 'operator']}>
                  <SignalHubPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mission-archives"
              element={
                <ProtectedRoute allowedRoles={['commander', 'operator']}>
                  <MissionControlPage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CommandShell>
      </AuthProvider>
    </BrowserRouter>
  );
}
