import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Eye,
  Flame,
  HeartPulse,
  Layers,
  Loader2,
  Radio,
  RefreshCw,
  Shield,
  ShieldAlert,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { heroApi } from '../api/heroApi';
import { missionApi } from '../api/missionApi';

/**
 * Dedicated Operational Staff Surveillance Deck.
 * For role: 'operator' (Operational Staff).
 * Displays live hero deployment matrix, active missions, elapsed time on duty,
 * recovery/downtime countdowns, and telemetry radar (Read-Only).
 */
export default function OperatorSurveillancePage() {
  const [heroes, setHeroes] = useState([]);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  async function loadSurveillanceData() {
    try {
      setLoading(true);
      const [hRes, mRes] = await Promise.all([heroApi.getHeroes(), missionApi.getMissions()]);
      setHeroes(hRes.data || []);
      setMissions(mRes.data || []);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load surveillance data:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSurveillanceData();
    const interval = setInterval(loadSurveillanceData, 15000); // 15s polling
    return () => clearInterval(interval);
  }, []);

  // Compute stats
  const onMissionCount = heroes.filter((h) => h.availabilityStatus === 'on_mission').length;
  const restingCount = heroes.filter((h) => h.availabilityStatus === 'resting').length;
  const availableCount = heroes.filter((h) => h.availabilityStatus === 'available').length;
  const activeMissions = missions.filter((m) => m.status === 'active');

  // Elapsed time formatter
  function getElapsedTime(startTime) {
    if (!startTime) return '00h 18m';
    const diffMs = Date.now() - new Date(startTime).getTime();
    if (diffMs < 0) return 'Just started';
    const mins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${String(hrs).padStart(2, '0')}h ${String(remMins).padStart(2, '0')}m`;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Banner Notice */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-500/30 bg-slate-950/80 p-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/40 bg-purple-950/40 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <Eye className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold tracking-widest text-purple-400 uppercase">
                Operational Staff Terminal // Telemetry Deck
              </span>
              <span className="rounded bg-purple-950/80 px-2 py-0.5 font-mono text-[10px] text-purple-300 border border-purple-500/30">
                READ-ONLY SURVEILLANCE
              </span>
            </div>
            <h1 className="text-xl font-black text-white sm:text-2xl font-heading">
              Baxter Building — Live Operative Surveillance
            </h1>
          </div>
        </div>

        {/* Refresh pill */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-400">
            Last Sync: {lastRefreshed.toLocaleTimeString()}
          </span>
          <button
            onClick={loadSurveillanceData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <Radio className="h-3.5 w-3.5 text-amber-400" />
            <span>Heroes Deployed</span>
          </div>
          <div className="mt-2 text-3xl font-black text-amber-400 font-mono">
            {onMissionCount} <span className="text-sm font-sans text-slate-400">/ {heroes.length}</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Engaged in active field operations</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <HeartPulse className="h-3.5 w-3.5 text-purple-400" />
            <span>Resting / Recovery</span>
          </div>
          <div className="mt-2 text-3xl font-black text-purple-400 font-mono">
            {restingCount}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Under medical / fatigue recovery</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Standby Available</span>
          </div>
          <div className="mt-2 text-3xl font-black text-emerald-400 font-mono">
            {availableCount}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Ready for instant dispatch</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <AlertOctagon className="h-3.5 w-3.5 text-cyan-400" />
            <span>Active Operations</span>
          </div>
          <div className="mt-2 text-3xl font-black text-cyan-400 font-mono">
            {activeMissions.length}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">City sectors under containment</p>
        </div>
      </div>

      {/* SECTION 1: HERO DEPLOYMENT & STATUS MATRIX */}
      <div className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-cyan-400" />
            <h3 className="text-lg font-black text-white sm:text-xl font-heading">
              Hero Deployment & Activity Matrix
            </h3>
          </div>
          <span className="font-mono text-xs text-slate-400">
            Real-Time Operative Surveillance
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {heroes.map((hero) => {
            // Find active mission for this hero
            const currentMission = missions.find(
              (m) =>
                m.status === 'active' &&
                m.assignedHeroes?.some((h) => (h._id || h) === hero._id || h.codename === hero.codename)
            );

            const isOnMission = hero.availabilityStatus === 'on_mission' || Boolean(currentMission);
            const isResting = hero.availabilityStatus === 'resting';

            return (
              <div
                key={hero._id}
                className={[
                  'rounded-2xl border p-5 transition backdrop-blur-md',
                  isOnMission
                    ? 'border-amber-500/40 bg-amber-950/20 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                    : isResting
                    ? 'border-purple-500/30 bg-purple-950/20'
                    : 'border-white/10 bg-slate-950/70',
                ].join(' ')}
              >
                {/* Hero Top */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-base font-black text-white font-heading">
                      {hero.codename}
                    </h4>
                    <p className="text-xs text-slate-400">{hero.realName}</p>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <span className="text-slate-400">Power:</span>{' '}
                    <span className="font-bold text-cyan-300">{hero.powerLevel}</span>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="mt-3">
                  {isOnMission ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-950/60 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
                      DEPLOYED ON MISSION
                    </span>
                  ) : isResting ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-950/60 px-2.5 py-0.5 font-mono text-[11px] font-bold text-purple-300">
                      <HeartPulse className="h-3 w-3 text-purple-400" />
                      RECOVERY // DOWNTIME
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      AVAILABLE STANDBY
                    </span>
                  )}
                </div>

                {/* Mission or Downtime Details */}
                <div className="mt-4 border-t border-white/10 pt-3">
                  {currentMission ? (
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">
                        Current Mission:
                      </span>
                      <p className="font-bold text-xs text-white truncate mt-0.5">
                        {currentMission.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Time on Duty:</span>
                        <span className="font-bold text-amber-300">
                          {getElapsedTime(currentMission.startTime)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Progress:</span>
                        <span className="font-bold text-cyan-300">
                          {currentMission.progress || 0}%
                        </span>
                      </div>
                    </div>
                  ) : isResting ? (
                    <div>
                      <span className="font-mono text-[10px] text-purple-300 uppercase">
                        Recovery Window:
                      </span>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Post-Mission Medical Decontamination
                      </p>
                      <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Est. RTD:</span>
                        <span className="text-purple-300 font-bold">~35 mins</span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">
                        Location:
                      </span>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Baxter Building Headquarters
                      </p>
                      <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Readiness:</span>
                        <span className="text-emerald-400 font-bold">100% Optimal</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: ACTIVE CITY CRISIS MONITOR */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-amber-400" />
            <h3 className="text-lg font-black text-white sm:text-xl font-heading">
              Active Crisis Operations ({activeMissions.length})
            </h3>
          </div>
          <span className="font-mono text-xs text-slate-400">Manhattan Defense Grid</span>
        </div>

        {activeMissions.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-8 text-center">
            <p className="text-xs font-mono text-slate-400">
              Zero active crisis operations currently in progress. Manhattan grid is calm.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {activeMissions.map((m) => (
              <div
                key={m._id}
                className="rounded-2xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-400">{m.codename}</span>
                    <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300 uppercase">
                      {m.threatLevel}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    Deployed {getElapsedTime(m.startTime)} ago
                  </span>
                </div>

                <h4 className="mt-2 text-base font-bold text-white font-heading">{m.title}</h4>
                <p className="mt-1 text-xs text-slate-300 font-sans">{m.description}</p>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex justify-between font-mono text-xs mb-1">
                    <span className="text-slate-400">Containment Progress:</span>
                    <span className="text-cyan-400 font-bold">{m.progress || 0}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
                      style={{ width: `${m.progress || 0}%` }}
                    />
                  </div>
                </div>

                {/* Assigned heroes */}
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400 font-mono">Assigned Squad:</span>
                    {m.assignedHeroes?.map((h) => (
                      <span
                        key={h._id || h}
                        className="rounded bg-cyan-950 px-2 py-0.5 font-mono text-[11px] text-cyan-300 font-bold border border-cyan-500/30"
                      >
                        {h.codename || 'Operative'}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/missions/${m._id}`}
                    className="font-mono text-cyan-400 hover:text-white"
                  >
                    View Telemetry →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
