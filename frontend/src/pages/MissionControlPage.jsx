import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { missionApi } from '../api/missionApi';
import { useAuth } from '../context/AuthContext';

export default function MissionControlPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [threatFilter, setThreatFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showCompletedList, setShowCompletedList] = useState(true);
  const [expandCompletedCards, setExpandCompletedCards] = useState(false);
  const [showFailedList, setShowFailedList] = useState(true);

  // Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    codename: '',
    description: '',
    category: 'fire',
    threatLevel: 'moderate',
    priority: 'routine',
    location: 'Midtown Manhattan, NYC',
    durationHours: 4,
    requiredSkills: 'Superhuman Strength:8, Structural Stabilization:7',
    minPowerLevel: 75,
    requiredTeamSize: 1,
  });

  useEffect(() => {
    const emg = searchParams.get('emergency');
    if (emg) {
      const presets = {
        fire: {
          title: 'Midtown High-Rise Inferno & Grid Lockdown',
          codename: 'OP: SOLAR FLARE',
          description: 'Catastrophic fire spreading across 40 floors of Chrysler Building sector with electrical grid rupture.',
          category: 'fire',
          threatLevel: 'high',
          priority: 'urgent',
          requiredSkills: 'Pyrokinesis:8, Thermal Dissipation:7',
          minPowerLevel: 80,
          requiredTeamSize: 1,
        },
        flood: {
          title: 'East River Sub-Aquatic Surge & Trench Breach',
          codename: 'OP: TIDAL BULWARK',
          description: 'High-volume tidal surge threatening lower Manhattan subway infrastructure.',
          category: 'flood',
          threatLevel: 'high',
          priority: 'urgent',
          requiredSkills: 'Force Field Barrier:8, Structural Stabilization:7',
          minPowerLevel: 85,
          requiredTeamSize: 2,
        },
        attack: {
          title: 'Brooklyn Bridge Heavy Kinetic Assault',
          codename: 'OP: BEDROCK SHIELD',
          description: 'Hostile seismic shockwaves threatening suspension collapse during peak transit.',
          category: 'attack',
          threatLevel: 'omega',
          priority: 'critical',
          requiredSkills: 'Superhuman Strength:9, Structural Stabilization:8',
          minPowerLevel: 90,
          requiredTeamSize: 2,
        },
        medical: {
          title: 'Metropolitan Hospital Evacuation & Life Support',
          codename: 'OP: AEGIS PROTOCOL',
          description: 'Hazardous biochemical gas leak requiring total civilian bubble isolation.',
          category: 'medical',
          threatLevel: 'moderate',
          priority: 'urgent',
          requiredSkills: 'Hostage Protection:8, Force Field Barrier:7',
          minPowerLevel: 75,
          requiredTeamSize: 1,
        },
        tech: {
          title: 'Wall Street Quantum Mainframe Cyber Infiltration',
          codename: 'OP: CIPHER BREAK',
          description: 'Rogue AI attempting mainframe breach on Baxter satellite communication towers.',
          category: 'tech',
          threatLevel: 'moderate',
          priority: 'urgent',
          requiredSkills: 'Scientific Analysis:8, Tactical Planning:7',
          minPowerLevel: 80,
          requiredTeamSize: 1,
        },
        other: {
          title: '',
          codename: `OP: CUSTOM-${Math.floor(100 + Math.random() * 900)}`,
          description: '',
          category: 'other',
          threatLevel: 'moderate',
          priority: 'urgent',
          requiredSkills: 'Tactical Planning:7, Force Field Barrier:7',
          minPowerLevel: 75,
          requiredTeamSize: 2,
        },
      };

      if (presets[emg]) {
        setFormData((prev) => ({
          ...prev,
          ...presets[emg],
        }));
        setShowCreateModal(true);
      }
    }
  }, [searchParams]);

  async function loadMissions() {
    try {
      setLoading(true);
      setError('');
      const res = await missionApi.getMissions({
        status: statusFilter,
        threat: threatFilter,
        priority: priorityFilter,
        search,
      });
      setMissions(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load missions');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMissions();
  }, [statusFilter, threatFilter, priorityFilter, search]);

  async function handleSeedMissions() {
    try {
      setLoading(true);
      await missionApi.seedMissions();
      await loadMissions();
    } catch (err) {
      setError(err.message || 'Failed to seed missions');
      setLoading(false);
    }
  }

  async function handleCreateMission(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');

      const parsedSkills = formData.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          const [name, minLvl] = s.split(':');
          return { name: name.trim(), minLevel: Number(minLvl) || 6 };
        });

      const startTime = new Date();
      const endTime = new Date(Date.now() + Number(formData.durationHours) * 60 * 60 * 1000);

      const createdRes = await missionApi.createMission({
        title: formData.title,
        codename: formData.codename,
        description: formData.description,
        category: formData.category,
        threatLevel: formData.threatLevel,
        priority: formData.priority,
        location: formData.location,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        requiredSkills: parsedSkills,
        minPowerLevel: Number(formData.minPowerLevel),
        requiredTeamSize: Number(formData.requiredTeamSize),
      });

      setShowCreateModal(false);
      setFormData({
        title: '',
        codename: '',
        description: '',
        category: 'fire',
        threatLevel: 'moderate',
        priority: 'routine',
        location: 'Midtown Manhattan, NYC',
        durationHours: 4,
        requiredSkills: 'Superhuman Strength:8, Structural Stabilization:7',
        minPowerLevel: 75,
        requiredTeamSize: 1,
      });
      if (createdRes?.data?._id) {
        navigate(`/missions/${createdRes.data._id}`);
      } else {
        await loadMissions();
      }
    } catch (err) {
      setError(err.message || 'Failed to initialize mission');
    } finally {
      setSubmitting(false);
    }
  }

  function getThreatBadge(level) {
    switch (level) {
      case 'omega':
        return <span className="px-2 py-0.5 text-xs font-black rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">OMEGA THREAT</span>;
      case 'high':
        return <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40">HIGH THREAT</span>;
      case 'moderate':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">MODERATE</span>;
      default:
        return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">LOW</span>;
    }
  }

  function getStatusPill(status) {
    switch (status) {
      case 'active':
        return <span className="flex items-center gap-1 text-xs font-bold text-cyan-300"><Activity className="w-3.5 h-3.5 animate-spin" /> Active Operation</span>;
      case 'completed':
        return <span className="flex items-center gap-1 text-xs font-bold text-emerald-400"><CheckCircle2 className="w-3.5 h-3.5" /> Resolved</span>;
      case 'failed':
        return <span className="flex items-center gap-1 text-xs font-bold text-rose-400"><AlertOctagon className="w-3.5 h-3.5" /> Deadline Missed</span>;
      case 'aborted':
        return <span className="flex items-center gap-1 text-xs font-bold text-slate-400"><AlertOctagon className="w-3.5 h-3.5" /> Aborted</span>;
      default:
        return <span className="flex items-center gap-1 text-xs font-bold text-amber-400"><Clock className="w-3.5 h-3.5" /> Planned / Standby</span>;
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Compass className="w-4 h-4" />
            Tactical Operations Command
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Mission Control & Squad Dispatch</h1>
          <p className="text-slate-400 text-sm mt-1">
            Coordinate crisis responses across New York City, assign Fantastic Four heroes, and track real-time resolution progress.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user?.role === 'commander' && missions.length === 0 && (
            <button
              onClick={handleSeedMissions}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-sm font-medium border border-cyan-500/30 transition shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              Seed NYC Crises
            </button>
          )}

          {user?.role === 'commander' ? (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold rounded-lg text-sm transition shadow-lg shadow-cyan-500/20"
            >
              <Plus className="w-4 h-4" />
              Launch Mission
            </button>
          ) : (
            <span className="text-xs font-mono px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Operative Deployment Board
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-sm flex items-center gap-3">
          <AlertOctagon className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Tab Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 backdrop-blur-sm">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search missions, codenames, locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter tabs */}
          {['all', 'planned', 'active', 'completed', 'failed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-950/40 text-slate-400 hover:text-slate-200 border border-slate-800/60'
              }`}
            >
              {st === 'all' ? 'All Missions' : st}
            </button>
          ))}

          <span className="text-slate-700">|</span>

          {/* Threat filter */}
          {['all', 'omega', 'high', 'moderate'].map((th) => (
            <button
              key={th}
              onClick={() => setThreatFilter(th)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold uppercase transition ${
                threatFilter === th
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-slate-950/40 text-slate-400 hover:text-slate-200 border border-slate-800/60'
              }`}
            >
              {th}
            </button>
          ))}

          <span className="text-slate-700">|</span>

          {/* Priority filter */}
          {['all', 'critical', 'urgent', 'routine'].map((pr) => (
            <button
              key={pr}
              onClick={() => setPriorityFilter(pr)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                priorityFilter === pr
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-950/40 text-slate-400 hover:text-slate-200 border border-slate-800/60'
              }`}
            >
              {pr === 'all' ? 'All Priority' : pr}
            </button>
          ))}

          <button
            onClick={loadMissions}
            title="Refresh"
            className="p-2 rounded-lg bg-slate-950/40 text-slate-400 hover:text-cyan-300 border border-slate-800/60 transition ml-auto sm:ml-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mission Operations Layout: 2-Column Command Split when statusFilter === 'all' */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-900/40 rounded-xl border border-slate-800/50 animate-pulse p-6" />
          ))}
        </div>
      ) : missions.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/30 rounded-2xl border border-slate-800/60">
          <ShieldAlert className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-300">No Operations In This Sector</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
            Click "Seed NYC Crises" above to generate realistic Fantastic Four emergency response scenarios!
          </p>
        </div>
      ) : (() => {
        const renderMissionCard = (mission) => {
          const assignedCount = mission.assignedHeroes?.length || 0;
          const targetCount = mission.requiredTeamSize || 1;
          const isFailed = mission.status === 'failed';
          const isCompleted = !isFailed && (mission.status === 'completed' || mission.progress === 100);
          const isAborted = mission.status === 'aborted';
          const needsDispatch = !isCompleted && !isAborted && !isFailed && assignedCount < targetCount;

          return (
            <div
              key={mission._id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 group cursor-pointer ${
                isFailed
                  ? 'bg-gradient-to-b from-rose-950/35 via-slate-900/95 to-slate-950/95 border-rose-500/50 shadow-[0_0_25px_rgba(244,63,94,0.12)] hover:border-rose-400'
                  : isCompleted
                  ? 'bg-gradient-to-b from-emerald-950/35 via-slate-900/95 to-slate-950/95 border-emerald-500/50 shadow-[0_0_25px_rgba(16,185,129,0.12)] hover:border-emerald-400'
                  : isAborted
                  ? 'bg-gradient-to-b from-rose-950/20 to-slate-950/95 border-rose-500/30 opacity-75'
                  : 'bg-gradient-to-b from-slate-900/90 to-slate-950/90 border-slate-800/80 hover:border-cyan-500/50 hover:shadow-xl hover:shadow-cyan-950/20'
              }`}
              onClick={() => navigate(`/missions/${mission._id}`)}
            >
              <div>
                {isFailed && (
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-mono font-bold text-rose-300">
                    <span className="flex items-center gap-1.5">
                      <AlertOctagon className="h-3.5 w-3.5 text-rose-400" />
                      MISSION FAILED
                    </span>
                    <span>DEADLINE EXPIRED</span>
                  </div>
                )}
                {isCompleted && (
                  <div
                    className={`mb-3 flex items-center justify-between rounded-lg border px-2.5 py-1 text-[11px] font-mono font-bold ${
                      mission.isLateRecovery
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                        : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          mission.isLateRecovery ? 'text-amber-300' : 'text-emerald-400'
                        }`}
                      />
                      {mission.isLateRecovery ? 'RESOLVED LATE' : 'MISSION COMPLETE'}
                    </span>
                    <span>{mission.isLateRecovery ? 'OFF-TIMELINE · 100%' : '100% RESOLVED'}</span>
                  </div>
                )}
                {!isFailed && !isCompleted && mission.isLateRecovery && (
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-mono font-bold text-amber-300">
                    <span>LATE RECOVERY</span>
                    <span>EXTENDED WINDOW</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-mono text-cyan-400 tracking-wider">
                    {mission.codename}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase font-bold rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      {mission.priority || 'routine'}
                    </span>
                    {getThreatBadge(mission.threatLevel)}
                  </div>
                </div>

                <h2
                  className={`text-base font-bold transition leading-snug mb-1.5 ${
                    isCompleted
                      ? 'text-emerald-50 group-hover:text-emerald-300'
                      : 'text-white group-hover:text-cyan-300'
                  }`}
                >
                  {mission.title}
                </h2>

                <p className="text-xs text-slate-400 line-clamp-2 mb-3">{mission.description}</p>

                <div className="space-y-1 mb-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">{getStatusPill(mission.status)}</span>
                    <span
                      className={`font-mono font-bold ${
                        isCompleted ? 'text-emerald-300' : 'text-slate-200'
                      }`}
                    >
                      {mission.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        mission.progress === 100
                          ? 'bg-emerald-500'
                          : mission.progress > 50
                          ? 'bg-cyan-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${mission.progress}%` }}
                    />
                  </div>
                </div>

                <div className="text-xs text-slate-400 space-y-1 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-slate-500" />
                    <span>{mission.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>
                      Deadline:{' '}
                      {new Date(mission.endTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {mission.assignedHeroes?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {mission.assignedHeroes.map((h) => {
                        const contrib = (mission.heroContributions || []).find(
                          (c) => (c.heroId?._id || c.heroId)?.toString() === h._id?.toString()
                        );
                        const pct = contrib ? contrib.progress : mission.progress;
                        return (
                          <span
                            key={h._id}
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] border ${
                              isCompleted || pct >= 100
                                ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
                                : 'bg-cyan-950/60 border-cyan-500/30 text-cyan-300'
                            }`}
                          >
                            {h.codename} · {pct}%
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div
                className={`pt-3 border-t flex items-center justify-between text-xs ${
                  isCompleted ? 'border-emerald-500/20' : 'border-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Users
                    className={`w-3.5 h-3.5 ${
                      isCompleted ? 'text-emerald-400' : 'text-cyan-400'
                    }`}
                  />
                  <span className="text-slate-300">
                    {assignedCount} / {targetCount} Deployed
                  </span>
                </div>

                {needsDispatch ? (
                  <span className="text-amber-300 group-hover:translate-x-1 transition font-bold">
                    View & Dispatch ➔
                  </span>
                ) : (
                  <span
                    className={`group-hover:translate-x-1 transition font-bold ${
                      isCompleted ? 'text-emerald-300' : 'text-cyan-400'
                    }`}
                  >
                    View Mission Detail ➔
                  </span>
                )}
              </div>
            </div>
          );
        };

        if (statusFilter !== 'all') {
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {missions.map(renderMissionCard)}
            </div>
          );
        }

        const pendingAndActive = missions.filter(
          (m) => m.status === 'active' || m.status === 'planned'
        );
        const completedList = missions.filter(
          (m) => m.status === 'completed' || (m.status !== 'failed' && m.progress === 100)
        );
        const failedAndAborted = missions.filter(
          (m) => m.status === 'failed' || m.status === 'aborted'
        );

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Active & Pending Missions */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-slate-900/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-cyan-400" />
                  <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                    Active &amp; Pending Operations ({pendingAndActive.length})
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-cyan-300">Live Queue</span>
              </div>

              {pendingAndActive.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center">
                  <CheckCircle2 className="h-9 w-9 text-emerald-400/70 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-300">
                    No Pending or Active Crises
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    All ongoing incidents have been resolved or archived on the right.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingAndActive.map(renderMissionCard)}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Minimized Completed + Failed Operations */}
            <div className="lg:col-span-5 space-y-5">
              {/* 1. Completed Missions (Minimized Archive List) */}
              <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/70 overflow-hidden">
                <div className="flex items-center justify-between border-b border-emerald-500/20 bg-emerald-950/25 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setShowCompletedList((prev) => !prev)}
                    className="flex items-center gap-2 text-left"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-200">
                      Completed ({completedList.length})
                    </span>
                    {showCompletedList ? (
                      <ChevronUp className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-emerald-300" />
                    )}
                  </button>

                  {completedList.length > 0 && showCompletedList && (
                    <button
                      type="button"
                      onClick={() => setExpandCompletedCards((prev) => !prev)}
                      className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
                    >
                      {expandCompletedCards ? 'Minimize Rows' : 'Expand Cards'}
                    </button>
                  )}
                </div>

                {showCompletedList && (
                  <div className="p-3 space-y-2 max-h-[340px] overflow-y-auto" data-lenis-prevent>
                    {completedList.length === 0 ? (
                      <p className="py-4 text-center font-mono text-xs text-slate-500">
                        No completed missions yet.
                      </p>
                    ) : expandCompletedCards ? (
                      <div className="space-y-3">{completedList.map(renderMissionCard)}</div>
                    ) : (
                      completedList.map((m) => (
                        <div
                          key={m._id}
                          onClick={() => navigate(`/missions/${m._id}`)}
                          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-slate-950/75 px-3.5 py-2.5 hover:border-emerald-400/60 hover:bg-emerald-950/20 transition cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] font-bold text-emerald-400">
                                {m.codename}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                                  m.isLateRecovery
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-emerald-500/20 text-emerald-300'
                                }`}
                              >
                                {m.isLateRecovery ? 'LATE · 100%' : '100%'}
                              </span>
                            </div>
                            <p className="truncate text-xs font-semibold text-slate-200 group-hover:text-emerald-200">
                              {m.title}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-emerald-300 group-hover:translate-x-0.5 transition">
                            Details ➔
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* 2. Failed & Aborted Missions */}
              <div className="rounded-2xl border border-rose-500/35 bg-slate-900/70 overflow-hidden">
                <div className="flex items-center justify-between border-b border-rose-500/20 bg-rose-950/25 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setShowFailedList((prev) => !prev)}
                    className="flex items-center gap-2 text-left"
                  >
                    <AlertOctagon className="h-4 w-4 text-rose-400" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-200">
                      Failed / Aborted ({failedAndAborted.length})
                    </span>
                    {showFailedList ? (
                      <ChevronUp className="h-3.5 w-3.5 text-rose-300" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-rose-300" />
                    )}
                  </button>
                  <span className="font-mono text-[10px] text-rose-300/80">
                    Deadline Missed
                  </span>
                </div>

                {showFailedList && (
                  <div className="p-3 space-y-2 max-h-[340px] overflow-y-auto" data-lenis-prevent>
                    {failedAndAborted.length === 0 ? (
                      <p className="py-4 text-center font-mono text-xs text-slate-500">
                        Zero failed missions — all deadlines met.
                      </p>
                    ) : (
                      failedAndAborted.map((m) => (
                        <div
                          key={m._id}
                          onClick={() => navigate(`/missions/${m._id}`)}
                          className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-slate-950/75 px-3.5 py-2.5 hover:border-rose-400/60 hover:bg-rose-950/20 transition cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[10px] font-bold text-rose-400">
                                {m.codename}
                              </span>
                              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-rose-300">
                                {m.status === 'failed' ? `FAILED · ${m.progress}%` : 'ABORTED'}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                {m.assignedHeroes?.length || 0}/{m.requiredTeamSize || 1} Heroes
                              </span>
                            </div>
                            <p className="truncate text-xs font-semibold text-slate-200 group-hover:text-rose-200 mt-0.5">
                              {m.title}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-rose-300 group-hover:translate-x-0.5 transition">
                            Details ➔
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: Create Mission */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div data-lenis-prevent className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto overscroll-contain">
            <h2 className="text-xl font-bold text-white mb-1">Launch Crisis Operation</h2>
            <p className="text-xs text-slate-400 mb-4">Initialize a new emergency incident for the Fantastic Force.</p>

            <form onSubmit={handleCreateMission} className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1">Operation Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lower East Side Sub-Station Overload"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Codename</label>
                  <input
                    type="text"
                    required
                    placeholder="OPERATION: TITAN"
                    value={formData.codename}
                    onChange={(e) => setFormData({ ...formData, codename: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500 uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500 capitalize"
                  >
                    <option value="fire">Fire Emergency</option>
                    <option value="attack">City Under Attack</option>
                    <option value="flood">Flood Rescue</option>
                    <option value="tech">Tech Crisis</option>
                    <option value="medical">Medical Emergency</option>
                    <option value="other">Custom / Other Operation</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Threat Level</label>
                  <select
                    value={formData.threatLevel}
                    onChange={(e) => {
                      const nextThreat = e.target.value;
                      const powerMap = { low: 65, moderate: 75, high: 85, omega: 92 };
                      setFormData({
                        ...formData,
                        threatLevel: nextThreat,
                        minPowerLevel: powerMap[nextThreat] || formData.minPowerLevel,
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="low">Low Threat</option>
                    <option value="moderate">Moderate Threat</option>
                    <option value="high">High Threat</option>
                    <option value="omega">Omega Threat</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Response Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Duration (Hours)</label>
                  <input
                    type="number"
                    min="1"
                    max="48"
                    value={formData.durationHours}
                    onChange={(e) => setFormData({ ...formData, durationHours: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Required Skills (Format: SkillName:MinLevel)</label>
                <input
                  type="text"
                  placeholder="Superhuman Strength:8, Force Field Barrier:7"
                  value={formData.requiredSkills}
                  onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Min Power Level (1-100)</label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={formData.minPowerLevel}
                    onChange={(e) => setFormData({ ...formData, minPowerLevel: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Required Team Size</label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={formData.requiredTeamSize}
                    onChange={(e) => setFormData({ ...formData, requiredTeamSize: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Tactical Brief / Description</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Incident details and civilian risk..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg transition"
                >
                  {submitting ? 'Launching...' : 'Initialize Operation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
