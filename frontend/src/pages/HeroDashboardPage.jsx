import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Dumbbell,
  FileText,
  Flame,
  HeartPulse,
  History,
  Layers,
  Loader2,
  LogOut,
  Radio,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { heroApi } from '../api/heroApi';
import { missionApi } from '../api/missionApi';
import { useAuth } from '../context/AuthContext';

const HERO_VISUALS = {
  'Mister Fantastic': {
    image: '/images/heroes/mister-fantastic.jpg?v=3',
    icon: Compass,
    accentHex: '#38BDF8',
  },
  'Invisible Woman': {
    image: '/images/heroes/invisible-woman.jpg?v=3',
    icon: Shield,
    accentHex: '#00E5FF',
  },
  'Human Torch': {
    image: '/images/heroes/human-torch.jpg?v=3',
    icon: Flame,
    accentHex: '#F97316',
  },
  'The Thing': {
    image: '/images/heroes/the-thing.jpg?v=3',
    icon: Dumbbell,
    accentHex: '#FB923C',
  },
};

/**
 * Dedicated Hero Tactical Operations Terminal.
 * For Hero persona: Johnny Storm, Sue Storm, Ben Grimm, Reed Richards.
 * Allows hero to view assigned missions, update progress milestones, submit field logs,
 * and mark mission complete with automated tactical recovery.
 */
export default function HeroDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [heroProfile, setHeroProfile] = useState(null);
  const [activeMissions, setActiveMissions] = useState([]);
  const [completedMissions, setCompletedMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [fieldLogs, setFieldLogs] = useState({});
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Fallback hero if user does not have heroId populated
  const heroCodename = user?.heroId?.codename || 'Human Torch';

  async function loadHeroData() {
    try {
      setLoading(true);
      setFeedbackMsg('');

      // 1. Fetch all heroes to locate this hero's full profile
      const heroesRes = await heroApi.getHeroes();
      const heroList = heroesRes.data || [];
      const currentHero =
        heroList.find((h) => h._id === user?.heroId?._id) ||
        heroList.find((h) => h.codename.toLowerCase() === heroCodename.toLowerCase()) ||
        heroList[0];

      setHeroProfile(currentHero);

      if (currentHero) {
        // 2. Fetch all missions
        const missionsRes = await missionApi.getMissions();
        const allMissions = missionsRes.data || [];

        // Filter missions assigned to this hero
        const assigned = allMissions.filter(
          (m) =>
            m.assignedHeroes?.some(
              (h) => (h._id || h) === currentHero._id || h.codename === currentHero.codename
            )
        );

        const active = assigned.filter((m) => m.status === 'active' || m.status === 'planned');
        const done = assigned.filter((m) => m.status === 'completed' || m.status === 'failed');

        setActiveMissions(active);
        setCompletedMissions(done);
      }
    } catch (err) {
      console.error('Failed to load hero tactical data:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHeroData();
  }, [user]);

  // Handle individual hero milestone update
  async function handleUpdateProgress(missionId, newProgress) {
    try {
      setUpdatingId(missionId);
      setFeedbackMsg('');

      const res = await missionApi.updateTracking(missionId, {
        heroId: heroProfile?._id,
        progress: newProgress,
      });

      const updatedMission = res?.data;
      const isMissionCompleted = updatedMission?.status === 'completed';

      setFeedbackMsg(
        isMissionCompleted
          ? 'All squad objectives at 100%! Mission accomplished — recovery protocol activated.'
          : newProgress === 100
          ? `Your objective reached 100%! Combined mission progress is now ${updatedMission?.progress ?? 0}%.`
          : `Your progress updated to ${newProgress}% (Combined mission: ${updatedMission?.progress ?? newProgress}%).`
      );
      await loadHeroData();
    } catch (err) {
      setFeedbackMsg(err.message || 'Failed to update mission progress');
    } finally {
      setUpdatingId(null);
    }
  }

  // Handle field log submission
  async function handleSubmitFieldLog(missionId) {
    const text = fieldLogs[missionId];
    if (!text || !text.trim()) return;

    try {
      setUpdatingId(missionId);
      await missionApi.updateTracking(missionId, {
        logMessage: `[${heroProfile?.codename || 'Operative'}] ${text.trim()}`,
      });
      setFieldLogs((prev) => ({ ...prev, [missionId]: '' }));
      setFeedbackMsg('Tactical field log transmitted to Baxter Command.');
      await loadHeroData();
    } catch (err) {
      setFeedbackMsg(err.message || 'Failed to submit log');
    } finally {
      setUpdatingId(null);
    }
  }

  // Status color helpers
  function getHeroStatusBadge(status) {
    switch (status) {
      case 'on_mission':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-950/60 px-3 py-1 text-xs font-mono font-bold text-amber-300">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
            DEPLOYED ON MISSION
          </span>
        );
      case 'resting':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-950/60 px-3 py-1 text-xs font-mono font-bold text-purple-300">
            <HeartPulse className="h-3.5 w-3.5 text-purple-400" />
            POST-MISSION RECOVERY
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-3 py-1 text-xs font-mono font-bold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            STANDBY // READY FOR DISPATCH
          </span>
        );
    }
  }

  if (loading && !heroProfile) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <span className="ml-3 font-mono text-sm text-slate-400">
          Accessing Fantastic Force Tactical Uplink...
        </span>
      </div>
    );
  }

  const heroVisual = HERO_VISUALS[heroProfile?.codename] || HERO_VISUALS['Human Torch'];
  const HeroIcon = heroVisual.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Banner Notice */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/30 bg-slate-950/80 p-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-950/40 text-amber-300">
            <HeroIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold tracking-widest text-amber-400 uppercase">
                Hero Tactical Terminal // Earth-616 Operative
              </span>
              <span className="rounded bg-cyan-950/80 px-2 py-0.5 font-mono text-[10px] text-cyan-300 border border-cyan-500/30">
                ACTIVE UPLINK
              </span>
            </div>
            <h1 className="text-xl font-black text-white sm:text-2xl font-heading">
              {heroProfile?.codename} — Tactical Station
            </h1>
          </div>
        </div>

        {/* Operative Clearance Info */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-400">Clearance:</span>
          <span className="rounded-lg border border-white/10 bg-slate-900/80 px-3 py-1 font-mono text-xs font-bold text-amber-300">
            {heroProfile?.divisionRole || 'Field Vanguard'}
          </span>
        </div>
      </div>

      {/* Hero Dossier Card */}
      {heroProfile && (
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 p-6 shadow-xl backdrop-blur-md">
            {/* Subtle Atmospheric Hero Portrait Backdrop */}
            <img
              src={heroVisual.image}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-20 scale-105"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-950/65"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg"
                    style={{ borderColor: `${heroVisual.accentHex}88` }}
                  >
                    <img
                      src={heroVisual.image}
                      alt={heroProfile.codename}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] tracking-wider text-slate-400">
                      OPERATIVE IDENTITY
                    </span>
                    <h2 className="truncate text-xl font-black text-white font-heading sm:text-2xl">
                      {heroProfile.codename}
                    </h2>
                    <p className="truncate text-sm text-cyan-300 font-sans">
                      {heroProfile.realName}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="font-mono text-[10px] text-slate-400">POWER LEVEL</span>
                  <div className="text-xl font-black text-amber-400 font-mono sm:text-2xl">
                    {heroProfile.powerLevel}/100
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="font-mono text-xs text-slate-400">CURRENT STATUS:</span>
                {getHeroStatusBadge(heroProfile.availabilityStatus)}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-300 font-sans">
                {heroProfile.bio}
              </p>

              <div className="mt-4 border-t border-white/10 pt-3 space-y-1">
                <div className="flex justify-between font-mono text-xs text-slate-400">
                  <span>Tactical Rating:</span>
                  <span className="font-bold text-emerald-300">{heroProfile.rating ?? 95}/100</span>
                </div>
                <div className="flex justify-between font-mono text-xs text-slate-400">
                  <span>Completed / Failed:</span>
                  <span className="font-bold text-white">
                    {heroProfile.missionsCompleted || 0}{' '}
                    <span className="text-rose-400">/ {heroProfile.missionsFailed || 0}</span>
                  </span>
                </div>
                <div className="flex justify-between font-mono text-xs text-slate-400">
                  <span>Tactical Role:</span>
                  <span className="font-bold text-cyan-300">{heroProfile.divisionRole}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Capabilities & Specializations */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 shadow-xl backdrop-blur-md lg:col-span-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-400 uppercase">
              <Zap className="h-4 w-4 text-cyan-400" />
              Specialized Tactical Disciplines
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {heroProfile.skills?.map((s) => (
                <div
                  key={s.name}
                  className="rounded-xl border border-cyan-500/20 bg-slate-900/60 p-3.5"
                >
                  <div className="flex justify-between font-mono text-xs">
                    <span className="font-bold text-white">{s.name}</span>
                    <span className="text-cyan-400">Lv.{s.level}/10</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
                      style={{ width: `${s.level * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
              <span className="font-mono text-xs text-slate-400">Vanguard Navigation:</span>
              <Link
                to="/hero-network"
                className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                View Full Team Roster
              </Link>
              <Link
                to="/vanguard-leaderboard"
                className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Vanguard Leaderboard
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Status Feedback Notice */}
      {feedbackMsg && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-950/40 p-4 font-mono text-xs text-cyan-200 shadow-lg">
          <Sparkles className="h-4 w-4 text-cyan-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* SECTION: ACTIVE MISSIONS ASSIGNED TO THIS HERO */}
      <div className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Radio className="h-5 w-5 text-amber-400 animate-pulse" />
            <h3 className="text-lg font-black text-white sm:text-xl font-heading">
              Assigned Field Directives ({activeMissions.length})
            </h3>
          </div>
          <span className="font-mono text-xs text-slate-400">Live Mission Execution</span>
        </div>

        {activeMissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-10 text-center">
            <Shield className="mx-auto h-12 w-12 text-slate-600" />
            <h4 className="mt-3 text-base font-bold text-slate-300 font-heading">
              No Active Operations Assigned
            </h4>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
              {heroProfile?.codename} is currently on tactical standby. When Commander dispatches a squad from the Crisis Center, your objectives will appear here in real time.
            </p>
            <div className="mt-4">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 px-4 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/30"
              >
                Go to Crisis Center to Deploy Squad
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {activeMissions.map((mission) => {
              const isUpdating = updatingId === mission._id;
              const contributions = mission.heroContributions || [];
              const myContrib = contributions.find(
                (c) =>
                  (c.heroId?._id || c.heroId)?.toString() === heroProfile?._id?.toString() ||
                  c.codename === heroProfile?.codename
              );
              const myProgress = myContrib ? myContrib.progress : mission.progress || 0;
              const targetSquadSize = mission.requiredTeamSize || 1;
              const assignedCount = mission.assignedHeroes?.length || 0;
              const openSlots = Math.max(0, targetSquadSize - assignedCount);
              const myWeight = myContrib ? myContrib.weightShare : Math.round(100 / Math.max(1, targetSquadSize));
              const mySkillFocus = myContrib?.skillFocus || heroProfile?.divisionRole || 'Tactical Vanguard';
              const isMultiHero = targetSquadSize > 1 || assignedCount > 1;
              const reservedWeight = Math.max(
                0,
                100 - contributions.reduce((sum, c) => sum + (Number(c.weightShare) || 0), 0)
              );

              return (
                <div
                  key={mission._id}
                  className="rounded-2xl border border-cyan-500/30 bg-slate-950/80 p-6 shadow-[0_0_30px_rgba(6,182,212,0.15)] backdrop-blur-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-cyan-400">
                          {mission.codename}
                        </span>
                        <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300 border border-rose-500/30 uppercase">
                          {mission.threatLevel} THREAT
                        </span>
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300 border border-amber-500/30 uppercase">
                          {mission.priority}
                        </span>
                        {mission.isLateRecovery && (
                          <span className="rounded bg-orange-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-orange-300 border border-orange-500/30 uppercase">
                            LATE RECOVERY
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1 text-xl font-black text-white font-heading">
                        {mission.title}
                      </h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        Sector: {mission.location} · Deadline:{' '}
                        {new Date(mission.endTime).toLocaleTimeString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-xs text-slate-400">
                        {isMultiHero ? 'COMBINED MISSION PROGRESS' : 'TACTICAL PROGRESS'}
                      </span>
                      <div className="text-2xl font-black text-cyan-400 font-mono">
                        {mission.progress || 0}%
                      </div>
                      {isMultiHero && (
                        <div className="font-mono text-[11px] text-emerald-300">
                          Your Share: {myWeight}% · Your Progress: {myProgress}%
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Combined Mission Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between font-mono text-[11px] text-slate-400 mb-1">
                      <span>{isMultiHero ? 'Overall Squad Mission Progress' : 'Mission Progress'}</span>
                      <span className="text-cyan-300 font-bold">{mission.progress || 0}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <motion.div
                        className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${mission.progress || 0}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>

                  {/* Hero's Own Skill-Based Assignment & Teammate Contributions */}
                  <div className="mt-4 rounded-xl border border-cyan-500/25 bg-slate-900/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">
                          Your Skill Contribution Objective
                        </span>
                        <div className="text-sm font-bold text-white">{mySkillFocus}</div>
                      </div>
                      <span className="rounded-lg border border-cyan-500/30 bg-cyan-950/60 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                        {myWeight}% Mission Weight · {myProgress}% Done
                      </span>
                    </div>

                    {/* Individual Progress Bar */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950 border border-white/10">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-300"
                        style={{ width: `${myProgress}%` }}
                      />
                    </div>

                    {/* Multi-Hero Squad Contribution Breakdown */}
                    {isMultiHero && contributions.length > 0 && (
                      <div className="pt-2 border-t border-white/10">
                        <div className="font-mono text-[10px] uppercase text-slate-400 mb-2">
                          Squad Contributions (Mission hits 100% when all heroes reach 100%)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {contributions.map((c) => {
                            const isMe =
                              (c.heroId?._id || c.heroId)?.toString() === heroProfile?._id?.toString() ||
                              c.codename === heroProfile?.codename;
                            return (
                              <div
                                key={c.codename}
                                className={`rounded-lg border px-3 py-2 text-xs ${
                                  isMe
                                    ? 'border-cyan-400/40 bg-cyan-950/30'
                                    : 'border-white/10 bg-slate-950/60'
                                }`}
                              >
                                <div className="flex items-center justify-between font-mono">
                                  <span className="font-bold text-white">
                                    {c.codename} {isMe ? '(You)' : ''}
                                  </span>
                                  <span className={c.progress >= 100 ? 'text-emerald-400 font-bold' : 'text-cyan-300 font-bold'}>
                                    {c.progress}% <span className="text-slate-500">({c.weightShare}% wt)</span>
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                  {c.skillFocus}
                                </div>
                              </div>
                            );
                          })}
                          {openSlots > 0 && (
                            <div className="rounded-lg border border-dashed border-amber-500/35 bg-amber-950/20 px-3 py-2 text-xs">
                              <div className="flex items-center justify-between font-mono">
                                <span className="font-bold text-amber-300">
                                  {openSlots} Unassigned Slot{openSlots > 1 ? 's' : ''}
                                </span>
                                <span className="text-amber-200 font-bold">
                                  0% <span className="text-amber-400/70">({reservedWeight}% reserved)</span>
                                </span>
                              </div>
                              <div className="text-[10px] text-amber-200/70 truncate mt-0.5">
                                Awaiting Commander deployment of remaining squad skills
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Interactive Milestone Progression (Updates THIS Hero's contribution) */}
                  <div className="mt-5">
                    <span className="font-mono text-xs font-bold text-slate-300 uppercase">
                      Sync Your Objective Milestones:
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        { pct: 25, label: 'Sector Engaged' },
                        { pct: 50, label: 'Skill Deployed' },
                        { pct: 75, label: 'Threat Contained' },
                        { pct: 100, label: 'My Part Complete' },
                      ].map((stage) => (
                        <button
                          key={stage.pct}
                          disabled={isUpdating}
                          onClick={() => handleUpdateProgress(mission._id, stage.pct)}
                          className={[
                            'flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition font-mono',
                            myProgress >= stage.pct
                              ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-300'
                              : 'border-white/10 bg-slate-900/60 text-slate-400 hover:border-cyan-400 hover:text-white',
                          ].join(' ')}
                        >
                          <span className="text-sm font-black">{stage.pct}%</span>
                          <span className="text-[10px] font-sans font-medium">{stage.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Field Incident Log Dispatch */}
                  <div className="mt-5 rounded-xl border border-white/10 bg-slate-900/50 p-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                      <FileText className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Transmit Field Log to Baxter Command:</span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={fieldLogs[mission._id] || ''}
                        onChange={(e) =>
                          setFieldLogs((prev) => ({ ...prev, [mission._id]: e.target.value }))
                        }
                        placeholder={`Log field status (e.g. "Core stabilized, civilians extracted")`}
                        className="flex-1 rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                      <button
                        disabled={isUpdating}
                        onClick={() => handleSubmitFieldLog(mission._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 px-3 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/30 disabled:opacity-50"
                      >
                        <Send className="h-3 w-3" />
                        Log
                      </button>
                    </div>
                  </div>

                  {/* Complete Objective Button */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <Link
                      to={`/missions/${mission._id}`}
                      className="text-xs font-mono text-slate-400 hover:text-cyan-300"
                    >
                      View full mission dossier →
                    </Link>

                    {myProgress >= 100 && isMultiHero ? (
                      <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-4 py-2 text-xs font-mono font-bold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        {openSlots > 0
                          ? `Your Part 100% Complete — ${openSlots} Squad Slot${openSlots > 1 ? 's' : ''} Still Unfilled`
                          : 'Your Part 100% Complete — Waiting on Teammates'}
                      </span>
                    ) : (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleUpdateProgress(mission._id, 100)}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-110 disabled:opacity-50"
                      >
                        {isUpdating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {isMultiHero ? 'Complete My Objective (100%)' : 'Complete Mission & Return to Base'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION: MISSION HISTORY */}
      <div>
        <div className="mb-4 flex items-center gap-2 font-mono text-xs font-bold text-slate-400 uppercase">
          <History className="h-4 w-4 text-cyan-400" />
          <span>Operational Archive // Completed Missions ({completedMissions.length})</span>
        </div>

        {completedMissions.length === 0 ? (
          <p className="text-xs text-slate-500 font-mono">No archived missions recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {completedMissions.map((m) => (
              <div
                key={m._id}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-950/60 p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-300">{m.codename}</span>
                    {m.status === 'failed' ? (
                      <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-mono text-rose-300 border border-rose-500/30">
                        FAILED · DEADLINE MISSED
                      </span>
                    ) : m.isLateRecovery ? (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-mono text-amber-300 border border-amber-500/30">
                        RESOLVED LATE
                      </span>
                    ) : (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-mono text-emerald-300">
                        RESOLVED
                      </span>
                    )}
                  </div>
                  <h5 className="text-sm font-bold text-white mt-1">{m.title}</h5>
                  <p className="text-[11px] text-slate-400 font-mono">{m.location}</p>
                </div>
                <Award className="h-6 w-6 text-amber-400 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
