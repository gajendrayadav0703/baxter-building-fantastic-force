import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle,
  Clock,
  Compass,
  Lock,
  MessageSquare,
  Radio,
  RefreshCw,
  RotateCcw,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import { assignmentApi } from '../api/assignmentApi';
import { missionApi } from '../api/missionApi';
import { useAuth } from '../context/AuthContext';

export default function MissionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [mission, setMission] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [deployingAuto, setDeployingAuto] = useState(false);
  const [reopening, setReopening] = useState(false);
  const [reopenHours, setReopenHours] = useState(4);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Tactical log input
  const [newLog, setNewLog] = useState('');
  const [updatingLog, setUpdatingLog] = useState(false);

  // Progress update slider (for Hero operatives only)
  const [progressVal, setProgressVal] = useState(0);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setActionError('');
        } else {
          setSyncing(true);
        }

        const mRes = await missionApi.getMissionById(id);
        setMission(mRes.data);
        setProgressVal(mRes.data.progress || 0);

        if (user?.role === 'commander' || user?.role === 'operator') {
          const rRes = await assignmentApi.getRecommendations(id);
          setRecommendations(rRes.data || []);
        } else {
          setRecommendations([]);
        }
        setLastSyncedAt(new Date());
      } catch (err) {
        if (!silent) {
          setActionError(err.message || 'Failed to load mission details');
        }
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [id, user?.role]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isFailed = mission?.status === 'failed';
  const isClosed = mission?.status === 'completed' || mission?.status === 'aborted' || isFailed;
  const isHeroUser = user?.role === 'hero';
  const isCommander = user?.role === 'commander';

  // Auto-sync live progress & hero field logs every 8s while mission is open
  useEffect(() => {
    if (!mission || isClosed) return;
    const timer = setInterval(() => {
      loadData({ silent: true });
    }, 8000);
    return () => clearInterval(timer);
  }, [mission, isClosed, loadData]);

  async function handleAssignHero(heroId) {
    try {
      setActionError('');
      setActionSuccess('');
      const res = await assignmentApi.assignHero(heroId, id, 'Assault Vanguard');
      setActionSuccess(res.message || 'Hero deployed to mission!');
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Deployment blocked by conflict engine');
    }
  }

  async function handleAutoDeployBestFit() {
    if (!mission || isClosed) return;
    const currentAssigned = mission.assignedHeroes?.length || 0;
    const slotsNeeded = Math.max(1, (mission.requiredTeamSize || 1) - currentAssigned);

    const candidates = recommendations
      .filter((rec) => !rec.hasConflict && !rec.isAssigned)
      .slice(0, slotsNeeded);

    if (candidates.length === 0) {
      setActionError('No conflict-free heroes available for auto-deployment.');
      return;
    }

    try {
      setDeployingAuto(true);
      setActionError('');
      setActionSuccess('');
      for (const rec of candidates) {
        await assignmentApi.assignHero(rec.hero._id, id, 'Autonomous Vanguard');
      }
      setActionSuccess(
        `Auto-deployed ${candidates.map((c) => c.hero.codename).join(', ')} via Squad Sync Engine!`
      );
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Auto-deployment blocked by conflict engine');
    } finally {
      setDeployingAuto(false);
    }
  }

  async function handleReleaseHero(heroId) {
    try {
      setActionError('');
      setActionSuccess('');
      const res = await assignmentApi.releaseHero(heroId, id);
      setActionSuccess(res.message || 'Hero safely recalled! Slot reopened in Squad Sync.');
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Failed to recall hero');
    }
  }

  async function handleUpdateProgress(newStatus = null, overrideProgress = null) {
    try {
      setActionError('');
      const targetProgress = overrideProgress !== null ? overrideProgress : progressVal;
      const payload = { progress: targetProgress };
      if (newStatus) payload.status = newStatus;
      if (isHeroUser && (user?.heroId?._id || user?.heroId) && !newStatus) {
        payload.heroId = user.heroId._id || user.heroId;
      }
      await missionApi.updateTracking(id, payload);
      setActionSuccess(
        newStatus === 'completed'
          ? 'Operation marked resolved! Assigned squad rotated to recovery.'
          : newStatus === 'aborted'
          ? 'Operation aborted and deployed squad recalled.'
          : `Progress synced at ${targetProgress}%.`
      );
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Failed to update progress');
    }
  }

  async function handleReopenMission() {
    try {
      setReopening(true);
      setActionError('');
      setActionSuccess('');
      const res = await missionApi.reopenMission(id, reopenHours);
      setActionSuccess(
        res.message || `Mission reopened (+${reopenHours}h). You can now deploy heroes for late recovery.`
      );
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Failed to reopen mission');
    } finally {
      setReopening(false);
    }
  }

  async function handleAddLog(e) {
    e.preventDefault();
    if (!newLog.trim()) return;
    try {
      setUpdatingLog(true);
      await missionApi.updateTracking(id, { logMessage: newLog.trim() });
      setNewLog('');
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Failed to log update');
    } finally {
      setUpdatingLog(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-400">
        <Activity className="w-8 h-8 animate-spin mx-auto text-cyan-400 mb-2" />
        <p className="font-mono text-sm">Synchronizing tactical telemetry with Baxter Mainframe...</p>
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-rose-400">
        <ShieldAlert className="w-12 h-12 mx-auto mb-2" />
        <p>{actionError || 'Operation not found or access restricted.'}</p>
        <button
          onClick={() => navigate(isHeroUser ? '/hero-dashboard' : '/mission-control')}
          className="mt-4 px-4 py-2 bg-slate-800 rounded-lg text-xs text-white"
        >
          {isHeroUser ? 'Back to Hero Operations' : 'Back to Mission Board'}
        </button>
      </div>
    );
  }

  const assignedCount = mission.assignedHeroes?.length || 0;
  const targetCount = mission.requiredTeamSize || 1;
  const openSlots = Math.max(0, targetCount - assignedCount);
  const isSquadFull = assignedCount >= targetCount && assignedCount > 0;
  const hasOpenSlots = !isClosed && openSlots > 0;

  // Split recommendations into deployed vs unselected reserve when squad is full
  const assignedRecs = recommendations.filter((rec) =>
    mission.assignedHeroes?.some((h) => h._id?.toString() === rec.hero._id?.toString())
  );
  const unassignedRecs = recommendations.filter(
    (rec) => !mission.assignedHeroes?.some((h) => h._id?.toString() === rec.hero._id?.toString())
  );

  // Match latest timeline update per hero for Commander live telemetry
  function getHeroLatestActivity(hero) {
    const logs = mission.timelineLogs || [];
    const codenameLower = hero.codename?.toLowerCase() || '';
    const realNameLower = hero.realName?.toLowerCase() || '';

    const matchingLogs = logs.filter((log) => {
      const author = (log.author || '').toLowerCase();
      const msg = (log.message || '').toLowerCase();
      return (
        (codenameLower && (author.includes(codenameLower) || msg.includes(`[${codenameLower}]`))) ||
        (realNameLower && author.includes(realNameLower.split(' ')[0]))
      );
    });

    if (matchingLogs.length > 0) {
      return matchingLogs[matchingLogs.length - 1];
    }
    return null;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6">
      {/* Back button */}
      <button
        onClick={() => navigate(isHeroUser ? '/hero-dashboard' : '/mission-control')}
        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 font-mono transition"
      >
        <ArrowLeft className="w-4 h-4" />{' '}
        {isHeroUser ? 'Back to Hero Operations' : 'Back to Operations Board'}
      </button>

      {/* Top Banner */}
      <div
        className={`p-6 rounded-2xl border shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
          isFailed
            ? 'bg-gradient-to-r from-rose-950/45 via-slate-900 to-slate-950 border-rose-500/50 shadow-[0_0_30px_rgba(244,63,94,0.15)]'
            : mission.status === 'completed' || mission.progress === 100
            ? 'bg-gradient-to-r from-emerald-950/45 via-slate-900 to-slate-950 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]'
            : 'bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-slate-800'
        }`}
      >
        <div>
          {isFailed && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-rose-400/50 bg-rose-500/20 px-3 py-1 font-mono text-xs font-bold text-rose-300">
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              MISSION FAILED // DEADLINE EXPIRED — OPERATIVE RATING &amp; POWER PENALIZED
            </div>
          )}
          {!isFailed && (mission.status === 'completed' || mission.progress === 100) && (
            <div
              className={`mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-bold ${
                mission.isLateRecovery
                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                  : 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
              }`}
            >
              <CheckCircle
                className={`h-4 w-4 ${mission.isLateRecovery ? 'text-amber-300' : 'text-emerald-400'}`}
              />
              {mission.isLateRecovery
                ? 'MISSION COMPLETE // RESOLVED LATE (OFF-TIMELINE)'
                : 'MISSION COMPLETE // 100% RESOLVED'}
            </div>
          )}
          {!isFailed && mission.isLateRecovery && mission.status !== 'completed' && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-500/15 px-3 py-1 font-mono text-xs font-bold text-amber-300">
              <Clock className="h-3.5 w-3.5 text-amber-300" />
              LATE RECOVERY // PAST ORIGINAL TIMELINE
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/40 border border-cyan-800/40 px-2 py-0.5 rounded">
              {mission.codename}
            </span>
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
              {mission.threatLevel} THREAT
            </span>
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {mission.priority || 'routine'} PRIORITY
            </span>
            <span className="text-xs font-semibold capitalize px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {mission.status}
            </span>
          </div>

          <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">{mission.title}</h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">{mission.description}</p>
        </div>

        {/* Quick status actions (Commander Only) */}
        {isCommander && (
          <div className="flex flex-wrap items-center gap-2">
            {isFailed && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={reopenHours}
                  onChange={(e) => setReopenHours(Number(e.target.value))}
                  className="rounded-lg border border-amber-500/40 bg-slate-950 px-2.5 py-2 font-mono text-xs font-bold text-amber-200 focus:border-amber-400 focus:outline-none cursor-pointer"
                >
                  <option value={2}>+2 Hours</option>
                  <option value={4}>+4 Hours</option>
                  <option value={8}>+8 Hours</option>
                </select>
                <button
                  onClick={handleReopenMission}
                  disabled={reopening}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-bold rounded-lg text-xs transition shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  <RotateCcw className={`w-4 h-4 ${reopening ? 'animate-spin' : ''}`} />
                  {reopening ? 'Reopening...' : 'Reopen & Extend Window'}
                </button>
              </div>
            )}
            {!isClosed && (
              <button
                onClick={() => handleUpdateProgress('completed', 100)}
                className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs transition shadow-lg shadow-emerald-600/20"
              >
                <CheckCircle className="w-4 h-4" /> Mark Resolved
              </button>
            )}
            {mission.status === 'planned' && (
              <button
                onClick={() => handleUpdateProgress('active')}
                className="flex items-center gap-1.5 px-3 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs transition shadow-lg shadow-cyan-500/20"
              >
                <Activity className="w-4 h-4" /> Activate Operation
              </button>
            )}
            {!isClosed && (
              <button
                onClick={() => handleUpdateProgress('aborted')}
                className="flex items-center gap-1.5 px-3 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold rounded-lg text-xs transition"
              >
                <Ban className="w-4 h-4" /> Abort
              </button>
            )}
          </div>
        )}
      </div>

      {actionError && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-emerald-300 text-sm flex items-center gap-3">
          <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Main Grid: Left Deployed Squad + Squad Sync, Right Live Telemetry & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Active Deployed Squad Panel */}
          <div className="bg-slate-900/80 rounded-2xl border border-cyan-500/30 p-6 backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest">
                  <Shield className="w-4 h-4" /> Deployed Vanguard Squad
                </div>
                <h2 className="text-lg font-bold text-white mt-0.5">
                  Active Operatives ({assignedCount} / {targetCount})
                </h2>
              </div>

              {isCommander && hasOpenSlots && (
                <button
                  onClick={handleAutoDeployBestFit}
                  disabled={deployingAuto}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs font-bold shadow-md shadow-cyan-500/20 transition disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {deployingAuto ? 'Deploying...' : `Auto-Deploy Best Fit (${openSlots} Slot${openSlots > 1 ? 's' : ''})`}
                </button>
              )}
            </div>

            {assignedCount === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-5 text-center text-xs text-slate-400">
                No heroes assigned yet. Use <strong>Auto-Deploy Best Fit</strong> or select from the open-slot recommendations below.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mission.assignedHeroes.map((hero) => {
                  const contrib = (mission.heroContributions || []).find(
                    (c) => (c.heroId?._id || c.heroId)?.toString() === hero._id?.toString()
                  );
                  const heroPct = contrib?.progress ?? 0;
                  const heroWeight = contrib?.weightShare ?? Math.round(100 / Math.max(1, assignedCount));

                  return (
                    <div
                      key={hero._id}
                      className="rounded-xl border border-cyan-500/30 bg-slate-950/70 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              isClosed || heroPct >= 100 ? 'bg-emerald-400' : 'bg-cyan-400 animate-ping'
                            }`}
                          />
                          <div>
                            <div className="text-sm font-bold text-white">{hero.codename}</div>
                            <div className="text-[11px] font-mono text-cyan-300/90">
                              {contrib?.skillFocus || hero.divisionRole}
                            </div>
                          </div>
                        </div>

                        {isCommander && !isClosed && (
                          <button
                            onClick={() => handleReleaseHero(hero._id)}
                            className="px-2.5 py-1 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 rounded-lg text-[11px] font-semibold transition"
                          >
                            Recall
                          </button>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[10px] text-slate-400">
                          <span>Weight: {heroWeight}%</span>
                          <span className={heroPct >= 100 ? 'text-emerald-400 font-bold' : 'text-cyan-300 font-bold'}>
                            {heroPct}% Complete
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
                          <div
                            className={`h-full transition-all duration-500 ${
                              heroPct >= 100 ? 'bg-emerald-400' : 'bg-cyan-400'
                            }`}
                            style={{ width: `${heroPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Squad Sync Engine: Only visible to Commander / Operator */}
          {!isHeroUser && (
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800/80 p-6 backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest">
                  <Sparkles className="w-4 h-4" /> Squad Sync Engine
                </div>
                <h2 className="text-xl font-bold text-white mt-1">
                  {isSquadFull
                    ? 'Why This Squad Was Selected'
                    : `Open Slot Recommendations (${openSlots} Slot${openSlots > 1 ? 's' : ''} Open)`}
                </h2>
                <p className="text-xs text-slate-400">
                  {isSquadFull
                    ? `All ${targetCount}/${targetCount} squad slots are filled. Selected operatives are highlighted below; remaining roster is locked unless you recall an operative.`
                    : 'Assign conflict-free heroes to fill open slots using Skill Coverage (45), Power (25), Readiness (20), and Workload (10).'}
                </p>
              </div>
              {isSquadFull && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/50 px-3 py-1 font-mono text-[11px] font-bold text-emerald-300">
                  <Lock className="h-3 w-3" /> SQUAD FULL ({assignedCount}/{targetCount})
                </span>
              )}
            </div>

            <div className="space-y-4">
              {/* Highlighted Deployed Best-Fit Heroes */}
              {assignedRecs.map((rec) => (
                <div
                  key={rec.hero._id}
                  className="p-4 rounded-xl border border-cyan-400/60 bg-gradient-to-r from-cyan-950/35 via-slate-950/80 to-emerald-950/20 shadow-[0_0_24px_rgba(6,182,212,0.12)]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-white">{rec.hero.codename}</h3>
                        <span className="text-xs text-slate-400 font-mono">({rec.hero.realName})</span>
                        <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
                          Match: {rec.fitScore}%
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          SELECTED BEST-FIT · DEPLOYED
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        {rec.hero.divisionRole} • Power: {rec.hero.powerLevel}/100
                      </p>
                    </div>

                    {isCommander && !isClosed && (
                      <button
                        onClick={() => handleReleaseHero(rec.hero._id)}
                        className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-bold transition flex items-center gap-1 self-start sm:self-auto"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Recall Hero
                      </button>
                    )}
                  </div>

                  {rec.scoreBreakdown && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-mono">
                      <span className="rounded bg-slate-900 border border-cyan-500/30 px-2 py-0.5 text-cyan-300">
                        Skills: {rec.scoreBreakdown.skillScore}/45
                      </span>
                      <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-indigo-300">
                        Power: {rec.scoreBreakdown.powerScore}/25
                      </span>
                      <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-emerald-300">
                        Readiness: {rec.scoreBreakdown.availabilityScore}/20
                      </span>
                      <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-amber-300">
                        Workload: {rec.scoreBreakdown.workloadScore}/10
                      </span>
                    </div>
                  )}

                  <div className="mt-3 pt-3 border-t border-cyan-500/20 flex flex-wrap gap-1.5">
                    {rec.reasons?.map((reason, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-slate-900/90 border border-cyan-500/25 text-cyan-100 px-2 py-0.5 rounded"
                      >
                        ✓ {reason}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {/* Divider when squad is full and reserve heroes exist */}
              {isSquadFull && unassignedRecs.length > 0 && (
                <div className="flex items-center gap-2 pt-2 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  <div className="h-px flex-1 bg-slate-800" />
                  <span>Unassigned Reserve Roster (Locked — Capacity Full)</span>
                  <div className="h-px flex-1 bg-slate-800" />
                </div>
              )}

              {/* Unassigned Heroes: Interactive only if slots are open; blurred/non-selectable when full */}
              {unassignedRecs.map((rec) => {
                const lockedByCapacity = isSquadFull || isClosed;

                return (
                  <div
                    key={rec.hero._id}
                    aria-disabled={lockedByCapacity}
                    className={`p-4 rounded-xl border transition-all ${
                      lockedByCapacity
                        ? 'bg-slate-950/35 border-slate-800/50 opacity-45 blur-[0.65px] pointer-events-none select-none'
                        : rec.hasConflict
                        ? 'bg-rose-950/10 border-rose-900/40'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-white">{rec.hero.codename}</h3>
                          <span className="text-xs text-slate-400 font-mono">({rec.hero.realName})</span>
                          <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-slate-900 text-slate-300 border border-slate-700">
                            Fit: {rec.fitScore}%
                          </span>
                          {!lockedByCapacity && rec.isRecommended && !rec.hasConflict && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                              OPTIMAL MATCH
                            </span>
                          )}
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-mono uppercase bg-slate-900 text-slate-400 border border-slate-800">
                            {rec.hero.availabilityStatus?.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">
                          {rec.hero.divisionRole} • Power: {rec.hero.powerLevel}/100
                        </p>
                      </div>

                      {/* Only show 1-Click Deploy to Commander when mission has open slots */}
                      <div>
                        {lockedByCapacity || !isCommander ? (
                          <span className="px-2.5 py-1 rounded bg-slate-900 text-slate-500 border border-slate-800 font-mono text-[10px] uppercase">
                            {lockedByCapacity ? 'Standby Reserve' : 'Read-Only'}
                          </span>
                        ) : rec.hasConflict ? (
                          <button
                            disabled
                            title="Deployment blocked by conflict safety engine"
                            className="px-3 py-1.5 bg-slate-800/60 text-slate-500 rounded-lg text-xs font-bold cursor-not-allowed border border-slate-700/40 flex items-center gap-1"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Conflict Blocked
                          </button>
                        ) : (
                          <button
                            onClick={() => handleAssignHero(rec.hero._id)}
                            className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-lg text-xs transition shadow-md shadow-cyan-500/20 flex items-center gap-1"
                          >
                            <Zap className="w-3.5 h-3.5" /> 1-Click Deploy
                          </button>
                        )}
                      </div>
                    </div>

                    {rec.scoreBreakdown && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-mono">
                        <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-cyan-300">
                          Skills: {rec.scoreBreakdown.skillScore}/45
                        </span>
                        <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-indigo-300">
                          Power: {rec.scoreBreakdown.powerScore}/25
                        </span>
                        <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-emerald-300">
                          Readiness: {rec.scoreBreakdown.availabilityScore}/20
                        </span>
                        <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-amber-300">
                          Workload: {rec.scoreBreakdown.workloadScore}/10
                        </span>
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t border-slate-800/50 space-y-1.5">
                      {!lockedByCapacity && rec.hasConflict && (
                        <div className="text-xs text-rose-300 font-medium flex items-start gap-1.5 bg-rose-950/30 p-2 rounded border border-rose-900/50">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400 mt-0.5" />
                          <div>
                            <strong>Deployment Conflict:</strong> {rec.conflictReasons?.join(' ')}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {rec.reasons?.map((reason, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded"
                          >
                            ✓ {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          )}
        </div>

        {/* Right 1 Col: Live Resolution Telemetry (Read-Only Live Sync for Commander; Editable for Hero) */}
        <div className="space-y-6">
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800/80 p-5 backdrop-blur-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" /> Resolution Telemetry
              </h3>
              <button
                onClick={() => loadData({ silent: true })}
                title="Refresh live telemetry"
                className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-mono text-slate-300 hover:border-cyan-500 hover:text-cyan-300 transition"
              >
                <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin text-cyan-400' : ''}`} />
                Live Sync
              </button>
            </div>

            {/* Live Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">
                  {isHeroUser ? 'Field Progress Control' : 'Live Hero Progress Sync'}
                </span>
                <span className="font-mono font-bold text-cyan-300">{mission.progress || 0}%</span>
              </div>

              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    mission.progress === 100
                      ? 'bg-emerald-500'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                  }`}
                  style={{ width: `${mission.progress || 0}%` }}
                />
              </div>

              {isHeroUser && !isClosed ? (
                <div className="pt-2 space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progressVal}
                    onChange={(e) => setProgressVal(Number(e.target.value))}
                    className="w-full accent-cyan-400 bg-slate-950 h-2 rounded-lg cursor-pointer"
                  />
                  <button
                    onClick={() => handleUpdateProgress()}
                    className="w-full py-1.5 bg-cyan-500 hover:bg-cyan-400 text-xs font-bold text-slate-950 rounded-lg transition"
                  >
                    Transmit Progress ({progressVal}%)
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="flex items-center gap-1 text-emerald-400/90">
                    <Radio className="w-3 h-3 animate-pulse" />
                    Auto-syncing from Hero Terminal
                  </span>
                  {lastSyncedAt && (
                    <span>{lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  )}
                </div>
              )}
            </div>

            {/* Live Per-Hero Skill Contribution Sync */}
            <div className="border-t border-slate-800 pt-3 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-slate-400">
                <span>Deployed Hero Contributions</span>
                <span className="text-cyan-300 font-bold">Total: {mission.progress || 0}%</span>
              </div>
              {assignedCount === 0 ? (
                <p className="text-xs text-slate-500">
                  No hero assigned yet. Progress updates will appear once a hero deploys and logs in.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {mission.assignedHeroes.map((hero) => {
                    const contrib = (mission.heroContributions || []).find(
                      (c) => (c.heroId?._id || c.heroId)?.toString() === hero._id?.toString()
                    );
                    const heroPct = contrib?.progress ?? 0;
                    const heroWeight = contrib?.weightShare ?? Math.round(100 / Math.max(1, assignedCount));
                    const earnedShare = Math.round((heroPct * heroWeight) / 100);
                    const latest = getHeroLatestActivity(hero);

                    return (
                      <div
                        key={hero._id}
                        className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white">{hero.codename}</span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                              heroPct >= 100
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : heroPct > 0
                                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {heroPct >= 100
                              ? '100% DONE'
                              : heroPct > 0
                              ? `SYNCING ${heroPct}%`
                              : 'AWAITING UPDATE'}
                          </span>
                        </div>

                        <div className="text-[11px] text-cyan-300/80 font-mono truncate">
                          Skill: {contrib?.skillFocus || hero.divisionRole}
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between font-mono text-[10px] text-slate-400">
                            <span>Share: +{earnedShare}% / {heroWeight}%</span>
                            <span className="text-slate-200 font-bold">{heroPct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
                            <div
                              className={`h-full transition-all duration-500 ${
                                heroPct >= 100 ? 'bg-emerald-400' : 'bg-cyan-400'
                              }`}
                              style={{ width: `${heroPct}%` }}
                            />
                          </div>
                        </div>

                        {latest && (
                          <p className="text-[10px] text-slate-500 truncate">
                            {latest.message}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {openSlots > 0 && (
                    <div className="rounded-lg border border-dashed border-amber-500/35 bg-amber-950/15 p-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">
                          {openSlots} Unassigned Squad Slot{openSlots > 1 ? 's' : ''}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          {Math.max(
                            0,
                            100 -
                              (mission.heroContributions || []).reduce(
                                (sum, c) => sum + (Number(c.weightShare) || 0),
                                0
                              )
                          )}
                          % RESERVED
                        </span>
                      </div>
                      <p className="text-[10px] text-amber-200/75">
                        Mission cannot reach 100% completion until all {targetCount} squad slots are deployed and completed.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-slate-800 pt-3 text-xs text-slate-400 space-y-2">
              <div className="flex justify-between gap-2">
                <span className="flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" /> Location:
                </span>
                <strong className="text-slate-200 text-right">{mission.location}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Window:
                </span>
                <strong className="text-slate-200 text-right font-mono">
                  {new Date(mission.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                  {new Date(mission.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Min Power Threshold:</span>
                <strong className="text-slate-200">{mission.minPowerLevel}/100</strong>
              </div>
              <div className="flex justify-between">
                <span>Target Team Size:</span>
                <strong className="text-slate-200">{targetCount} Heroes</strong>
              </div>
            </div>

            {mission.requiredSkills?.length > 0 && (
              <div className="border-t border-slate-800 pt-3">
                <div className="text-[11px] font-mono uppercase text-slate-400 mb-2">
                  Required Capabilities
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {mission.requiredSkills.map((sk, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300"
                    >
                      {sk.name} (L{sk.minLevel}+)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Timeline Logs */}
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800/80 p-5 backdrop-blur-sm space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" /> Tactical Timeline Log
            </h3>

            <form onSubmit={handleAddLog} className="space-y-2">
              <input
                type="text"
                placeholder="Log event (e.g. Civilians secured)..."
                value={newLog}
                onChange={(e) => setNewLog(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={updatingLog}
                className="w-full py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Post Operational Log
              </button>
            </form>

            <div data-lenis-prevent className="space-y-3 max-h-72 overflow-y-auto overscroll-contain pr-1">
              {mission.timelineLogs?.slice().reverse().map((log) => (
                <div key={log._id} className="text-xs border-l-2 border-cyan-500/50 pl-3 py-0.5 space-y-0.5">
                  <div className="flex justify-between text-slate-500 text-[10px] font-mono">
                    <span>{log.author || 'Commander'}</span>
                    <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-300">{log.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
