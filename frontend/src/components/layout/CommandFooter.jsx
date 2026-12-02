import { memo } from 'react';
import { Shield, Sparkles, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * CommandFooter: High-Tech Cyberpunk Nexus Footer.
 * Role-aware tactical module links so Heroes only access allotted operations.
 */
const CommandFooter = memo(function CommandFooter() {
  const { user, isAuthenticated } = useAuth();
  const role = isAuthenticated ? user?.role : null;

  const moduleLinks = (() => {
    if (role === 'hero') {
      return [
        { label: 'My Operations', to: '/hero-dashboard' },
        { label: 'Roster', to: '/hero-network' },
        { label: 'Leaders', to: '/vanguard-leaderboard' },
        { label: 'Command Home', to: '/' },
      ];
    }
    if (role === 'operator') {
      return [
        { label: 'Surveillance', to: '/operator-dashboard' },
        { label: 'Intel', to: '/threat-intelligence' },
        { label: 'Leaders', to: '/vanguard-leaderboard' },
        { label: 'Signal Hub', to: '/signal-hub' },
      ];
    }
    return [
      { label: 'Missions', to: '/mission-control' },
      { label: 'Roster', to: '/hero-network' },
      { label: 'Intel', to: '/threat-intelligence' },
      { label: 'Leaders', to: '/vanguard-leaderboard' },
      { label: 'Signal Hub', to: '/signal-hub', wide: true },
    ];
  })();

  return (
    <footer className="relative z-20 border-t border-white/10 bg-[#030712] text-slate-400 select-none">
      {/* Top Ambient Glow Line */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-12 items-center">
          {/* Col 1: Baxter Brand & Mission (5 cols) */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-950/50 text-cyan-400 shadow-md shadow-cyan-950/50">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-wider text-white font-heading">
                  BAXTER BUILDING
                </h3>
                <p className="text-[9px] font-mono tracking-widest text-cyan-400 font-semibold uppercase">
                  FANTASTIC FORCE // NEXUS COMMAND
                </p>
              </div>
            </div>

            <p className="mt-2 max-w-md text-[11px] leading-relaxed text-slate-400 font-sans">
              Autonomous tactical mission coordination, superhero availability tracking, and conflict detection system engineered for Earth-616 crisis operations.
            </p>

            {/* Live Operational Status Capsule */}
            <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-950/40 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>NEXUS ACTIVE // 5 SECTORS ONLINE</span>
            </div>
          </div>

          {/* Col 2: Tactical Navigation (3 cols) */}
          <div className="md:col-span-2 lg:col-span-3">
            <h4 className="text-[11px] font-mono font-bold tracking-wider text-slate-200 uppercase">
              Tactical Modules
            </h4>
            <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px] font-mono">
              {moduleLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`transition-colors hover:text-cyan-400 flex items-center gap-1 ${
                    item.wide ? 'col-span-2' : ''
                  }`}
                >
                  <span className="text-cyan-500/70">›</span> {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Col 3: Team CodeAnsh Spotlight & Engineering (4 cols) */}
          <div className="md:col-span-2 lg:col-span-4">
            {/* Team CodeAnsh Compact Card */}
            <div className="rounded-xl border border-cyan-400/30 bg-gradient-to-br from-slate-900/90 via-slate-950/80 to-indigo-950/30 p-3 shadow-md backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-black font-mono text-[10px] shadow-sm">
                    CA
                  </div>
                  <div>
                    <span className="text-xs font-bold tracking-wider text-white font-heading">
                      TEAM CODEANSH
                    </span>
                    <span className="block text-[8px] font-mono text-cyan-400 tracking-wider">
                      FULL-STACK ARCHITECTS
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-950/60 px-2 py-0.5 text-[9px] font-mono text-cyan-300">
                  <Sparkles className="h-2 w-2 text-cyan-400" />
                  DEV OR DIE
                </span>
              </div>

              <p className="mt-1.5 text-[10px] font-mono text-slate-400 leading-snug">
                Engineered with React, Tailwind CSS, Express &amp; MongoDB.
              </p>
            </div>

            {/* Real-Time Node Status */}
            <div className="mt-2 flex items-center gap-1.5 text-[9px] font-mono text-slate-500">
              <Activity className="h-2.5 w-2.5 text-cyan-400 animate-pulse" />
              <span>NODE: EARTH-616-PRIME · LATENCY: 14MS</span>
            </div>
          </div>
        </div>

        {/* Bottom Sub-Footer Bar */}
        <div className="mt-5 border-t border-white/5 pt-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[10px] font-mono text-slate-500">
          <p>
            © 2026 <span className="text-slate-300 font-semibold">Team CodeAnsh</span>. Baxter Building &amp; Fantastic Force. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <span className="hover:text-cyan-400 cursor-default transition-colors">
              SECURITY LEVEL 5
            </span>
            <span>·</span>
            <span className="hover:text-cyan-400 cursor-default transition-colors">
              RESTRICTED PROTOCOL
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
});

export default CommandFooter;
