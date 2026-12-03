import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Loader2,
  Lock,
  Radio,
  Shield,
  ShieldAlert,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { assignmentApi } from '../../api/assignmentApi';
import { missionApi } from '../../api/missionApi';
import { useAuth } from '../../context/AuthContext';
import {
  DURATION_OPTIONS,
  PRIORITY_OPTIONS,
  SECTOR_OPTIONS,
  SQUAD_SIZE_OPTIONS,
  THREAT_LEVEL_OPTIONS,
  getPriorityMeta,
  getThreatMeta,
} from '../../data/emergencies';

const STEPS = [
  { key: 'configure', label: '1. Mission Setup' },
  { key: 'select_squad', label: '2. Best-Fit Squad' },
  { key: 'deployed', label: '3. Deployed HUD' },
];

/**
 * Clean 3-step Tactical Dispatch Modal:
 * 1. Configure Mission parameters (no DB write yet).
 * 2. Preview Best-Fit Heroes via Squad Sync Engine -> choose "Deploy Mission Only" OR "Confirm & Dispatch Squad".
 * 3. Post-Deployment HUD with live mission status & links to Mission Control.
 */
export default function TacticalDispatchModal({ isOpen, onClose, emergency, initialConfig }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [step, setStep] = useState('configure');
  const [submitting, setSubmitting] = useState(false);
  const [deployMode, setDeployMode] = useState(null); // 'only' | 'squad'
  const [errorMessage, setErrorMessage] = useState('');

  // Commander Mission Parameters
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [customSkills, setCustomSkills] = useState([]);
  const [threatLevel, setThreatLevel] = useState('high');
  const [priority, setPriority] = useState('urgent');
  const [requiredTeamSize, setRequiredTeamSize] = useState(2);
  const [location, setLocation] = useState(SECTOR_OPTIONS[0]);
  const [durationHours, setDurationHours] = useState(4);

  // Preview Recommendations & Final Deployed Mission state
  const [draftCodename, setDraftCodename] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [selectedHeroIds, setSelectedHeroIds] = useState([]);
  const [deployedMission, setDeployedMission] = useState(null);

  useEffect(() => {
    if (!isOpen || !emergency) return;

    const shortCode =
      emergency.protocolCode?.split('//')[0]?.trim() || `NEXUS-${emergency.id.toUpperCase()}`;

    setStep('configure');
    setSubmitting(false);
    setDeployMode(null);
    setErrorMessage('');
    setCustomTitle(initialConfig?.title || `${emergency.title}: Tactical Response`);
    setCustomDescription(initialConfig?.description || emergency.summary || '');
    setCustomSkills(
      Array.isArray(initialConfig?.requiredSkills)
        ? initialConfig.requiredSkills
        : emergency.requiredSkills || []
    );
    setDraftCodename(
      initialConfig?.codename?.trim() ||
        `OP: ${shortCode}-${Math.floor(100 + Math.random() * 900)}`
    );
    setRecommendations([]);
    setSelectedHeroIds([]);
    setDeployedMission(null);

    setThreatLevel(initialConfig?.threatLevel || emergency.defaultThreatKey || 'high');
    setPriority(initialConfig?.priority || emergency.defaultPriorityKey || 'urgent');
    setRequiredTeamSize(initialConfig?.requiredTeamSize || emergency.defaultTeamSize || 2);
    setLocation(initialConfig?.location || emergency.defaultLocation || SECTOR_OPTIONS[0]);
    setDurationHours(initialConfig?.durationHours || emergency.defaultDurationHours || 4);
  }, [isOpen, emergency, initialConfig]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const optimalCandidateIds = useMemo(() => {
    return recommendations
      .filter((r) => !r.hasConflict)
      .slice(0, requiredTeamSize)
      .map((r) => r.hero._id);
  }, [recommendations, requiredTeamSize]);

  if (!isOpen || !emergency) return null;

  const threatMeta = getThreatMeta(threatLevel);
  const priorityMeta = getPriorityMeta(priority);

  const toggleHeroSelection = (rec) => {
    if (rec.hasConflict) return;
    const heroId = rec.hero._id;
    setSelectedHeroIds((prev) =>
      prev.includes(heroId) ? prev.filter((id) => id !== heroId) : [...prev, heroId]
    );
  };

  function buildMissionPayload(status = 'planned') {
    const startTime = new Date();
    const endTime = new Date(Date.now() + Number(durationHours) * 60 * 60 * 1000);
    const activeSkills = customSkills.length > 0 ? customSkills : emergency.requiredSkills || [];
    return {
      title: customTitle.trim() || `${emergency.title}: Tactical Response`,
      codename: draftCodename.trim().toUpperCase(),
      description: customDescription.trim() || emergency.summary,
      category: emergency.id === 'other' ? 'other' : emergency.id,
      threatLevel,
      priority,
      status,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      location: location.trim() || SECTOR_OPTIONS[0],
      requiredSkills: activeSkills.map((name) => ({ name, minLevel: 7 })),
      minPowerLevel: Number(initialConfig?.minPowerLevel) || threatMeta.minPower,
      requiredTeamSize: Number(requiredTeamSize),
    };
  }

  // Step 1 -> Step 2: Preview Best-Fit Heroes WITHOUT writing mission to DB yet
  const handleEvaluateSquad = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setErrorMessage('Please sign in first to evaluate squad and deploy missions.');
      return;
    }
    if (emergency.isCustom && (!customTitle.trim() || !draftCodename.trim())) {
      setErrorMessage('Custom Mission Title and Codename are required.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');

      const startTime = new Date();
      const endTime = new Date(Date.now() + Number(durationHours) * 60 * 60 * 1000);
      const activeSkills = customSkills.length > 0 ? customSkills : emergency.requiredSkills || [];

      const recRes = await assignmentApi.previewRecommendations({
        category: emergency.id === 'other' ? 'other' : emergency.id,
        threatLevel,
        priority,
        requiredSkills: activeSkills.map((name) => ({ name, minLevel: 7 })),
        minPowerLevel: Number(initialConfig?.minPowerLevel) || threatMeta.minPower,
        requiredTeamSize: Number(requiredTeamSize),
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationHours: Number(durationHours),
      });

      const recs = recRes.data || [];
      setRecommendations(recs);

      const autoPicked = recs
        .filter((r) => !r.hasConflict)
        .slice(0, Number(requiredTeamSize))
        .map((r) => r.hero._id);
      setSelectedHeroIds(autoPicked);

      setStep('select_squad');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to evaluate Best-Fit squad.');
    } finally {
      setSubmitting(false);
    }
  };

  // Option A in Step 2: Deploy Mission Only (no heroes assigned yet — Commander can assign later in Mission Control)
  const handleDeployMissionOnly = async () => {
    try {
      setSubmitting(true);
      setDeployMode('only');
      setErrorMessage('');

      const missionRes = await missionApi.createMission(buildMissionPayload('planned'));
      setDeployedMission(missionRes.data);
      setStep('deployed');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to deploy standby mission.');
    } finally {
      setSubmitting(false);
      setDeployMode(null);
    }
  };

  // Option B in Step 2: Create Mission + Dispatch Selected Heroes
  const handleConfirmSquadDispatch = async () => {
    if (selectedHeroIds.length === 0) {
      setErrorMessage('Select at least one available hero or choose "Deploy Mission Only".');
      return;
    }

    try {
      setSubmitting(true);
      setDeployMode('squad');
      setErrorMessage('');

      const missionRes = await missionApi.createMission(buildMissionPayload('planned'));
      const newMission = missionRes.data;

      for (const hId of selectedHeroIds) {
        await assignmentApi.assignHero(hId, newMission._id, 'Field Vanguard');
      }

      const freshMissionRes = await missionApi.getMissionById(newMission._id);
      setDeployedMission(freshMissionRes.data);
      setStep('deployed');
    } catch (err) {
      setErrorMessage(err.message || 'Squad dispatch blocked by conflict engine.');
    } finally {
      setSubmitting(false);
      setDeployMode(null);
    }
  };

  const hasAnyAvailableHero = recommendations.some((r) => !r.hasConflict);
  const isStandbyDeployment = deployedMission && (deployedMission.assignedHeroes?.length || 0) === 0;

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
        {/* Backdrop — intentionally does NOT close or auto-deploy on outside click */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dispatch-modal-title"
          className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-500/40 bg-slate-950/95 shadow-[0_0_50px_rgba(6,182,212,0.25)]"
        >
          {/* Header + Stepper */}
          <div className="shrink-0 border-b border-white/10 px-5 py-4 sm:px-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-950/50 text-cyan-300">
                  <Radio className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold tracking-widest text-cyan-400 uppercase">
                      Tactical Command
                    </span>
                    <span className="rounded-full border border-cyan-400/30 bg-cyan-950/60 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                      {emergency.protocolCode}
                    </span>
                  </div>
                  <h3 id="dispatch-modal-title" className="text-lg font-black text-white sm:text-xl font-heading">
                    {emergency.isCustom ? customTitle || 'CUSTOM MISSION' : emergency.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close dispatch modal"
                className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {STEPS.map((s, idx) => {
                const stepOrder = ['configure', 'select_squad', 'deployed'];
                const currentIdx = stepOrder.indexOf(step);
                const isDone = idx < currentIdx;
                const isCurrent = idx === currentIdx;
                return (
                  <div
                    key={s.key}
                    className={[
                      'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold',
                      isCurrent
                        ? 'border-cyan-400/60 bg-cyan-950/50 text-cyan-200'
                        : isDone
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                        : 'border-white/10 bg-slate-900/50 text-slate-500',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px]',
                        isCurrent
                          ? 'bg-cyan-400 text-slate-950 font-bold'
                          : isDone
                          ? 'bg-emerald-400 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-400',
                      ].join(' ')}
                    >
                      {isDone ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : idx + 1}
                    </span>
                    <span className="truncate">{s.label.replace(/^\d+\.\s/, '')}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scrollable Body */}
          <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
            {/* STEP 1: CLEAN MISSION DROPDOWNS */}
            {step === 'configure' && (
              <form id="mission-config-form" onSubmit={handleEvaluateSquad} className="space-y-4">
                {!isAuthenticated && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 shrink-0 text-amber-400" />
                      <span>Sign in as Commander or Operator to deploy missions.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate('/login');
                      }}
                      className="shrink-0 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                {emergency.isCustom && (
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-amber-400/30 bg-slate-900/70 p-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-amber-300">
                        Mission Title *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Custom Operation Title"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-amber-300">
                        Codename *
                      </label>
                      <input
                        type="text"
                        required
                        value={draftCodename}
                        onChange={(e) => setDraftCodename(e.target.value.toUpperCase())}
                        className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 font-mono text-sm font-bold uppercase text-cyan-300 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        Tactical Brief
                      </label>
                      <textarea
                        rows={2}
                        value={customDescription}
                        onChange={(e) => setCustomDescription(e.target.value)}
                        placeholder="Mission brief..."
                        className="w-full resize-none rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                      Threat Level
                    </label>
                    <select
                      value={threatLevel}
                      onChange={(e) => setThreatLevel(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                    >
                      {THREAT_LEVEL_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-slate-900">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <Zap className="h-3.5 w-3.5 text-amber-400" />
                      Response Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                    >
                      {PRIORITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-slate-900">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <Users className="h-3.5 w-3.5 text-violet-400" />
                      Squad Size
                    </label>
                    <select
                      value={requiredTeamSize}
                      onChange={(e) => setRequiredTeamSize(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                    >
                      {SQUAD_SIZE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-slate-900">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-cyan-400" />
                      Operation Window
                    </label>
                    <select
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                    >
                      {DURATION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-slate-900">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <Compass className="h-3.5 w-3.5 text-cyan-400" />
                      Target Sector
                    </label>
                    {emergency.isCustom ? (
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Enter any target sector or location..."
                        className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
                      />
                    ) : (
                      <select
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                      >
                        {SECTOR_OPTIONS.map((sec) => (
                          <option key={sec} value={sec} className="bg-slate-900">
                            {sec}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Compact Protocol Summary */}
                <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3 text-xs text-slate-300 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-400">
                      MIN POWER THRESHOLD:{' '}
                      <strong className="text-cyan-300">{threatMeta.minPower}/100</strong>
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      REQUIRED SKILLS:{' '}
                      <strong className="text-slate-200">
                        {(customSkills.length > 0 ? customSkills : emergency.requiredSkills).join(' · ') || 'General Tactical Support'}
                      </strong>
                    </span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    {customDescription.trim() || emergency.summary}
                  </p>
                </div>
              </form>
            )}

            {/* STEP 2: SYSTEM BEST-FIT SQUAD PREVIEW + TWO DEPLOY OPTIONS */}
            {step === 'select_squad' && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-slate-900/80 px-3.5 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded bg-cyan-950 px-2 py-0.5 font-mono font-bold text-cyan-300 border border-cyan-500/30">
                      {draftCodename}
                    </span>
                    <span>
                      Threat: <strong className={threatMeta.badgeClass}>{threatMeta.label}</strong>
                    </span>
                    <span>
                      Priority: <strong className={priorityMeta.badgeClass}>{priorityMeta.label}</strong>
                    </span>
                    <span>
                      Target: <strong className="text-white">{requiredTeamSize} Hero(es)</strong>
                    </span>
                  </div>
                  {optimalCandidateIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedHeroIds(optimalCandidateIds)}
                      className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/25"
                    >
                      Auto-Select Top {optimalCandidateIds.length}
                    </button>
                  )}
                </div>

                {!hasAnyAvailableHero && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200 flex items-start gap-2.5">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                    <div>
                      <strong>No heroes currently available!</strong> You can still click{' '}
                      <strong>Deploy Mission Only</strong> below to queue this mission on standby and assign heroes later in Mission Control.
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-cyan-400" />
                    <h4 className="font-mono text-xs font-bold tracking-wider text-slate-200 uppercase">
                      Best-Fit Squad Recommendations
                    </h4>
                  </div>
                  <span className="font-mono text-xs font-bold text-cyan-400">
                    Selected: {selectedHeroIds.length} / {requiredTeamSize}
                  </span>
                </div>

                <div className="grid gap-2.5">
                  {recommendations.map((rec) => {
                    const hero = rec.hero;
                    const isSelected = selectedHeroIds.includes(hero._id);
                    const isConflict = rec.hasConflict;

                    return (
                      <div
                        key={hero._id}
                        onClick={() => toggleHeroSelection(rec)}
                        className={[
                          'rounded-xl border p-3 transition-all',
                          isConflict
                            ? 'cursor-not-allowed border-rose-500/35 bg-rose-950/20 opacity-75'
                            : isSelected
                            ? 'cursor-pointer border-cyan-400 bg-cyan-950/35 shadow-[0_0_15px_rgba(6,182,212,0.18)]'
                            : 'cursor-pointer border-white/10 bg-slate-900/70 hover:border-white/25',
                        ].join(' ')}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={[
                                'flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                                isConflict
                                  ? 'border-rose-500/40 bg-rose-950 text-rose-400'
                                  : isSelected
                                  ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                                  : 'border-white/20 bg-slate-950',
                              ].join(' ')}
                            >
                              {isConflict ? (
                                <X className="h-3.5 w-3.5" />
                              ) : isSelected ? (
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              ) : null}
                            </div>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-white">{hero.codename}</span>
                                <span className="text-xs text-slate-400">({hero.realName})</span>
                                {rec.isRecommended && !isConflict && (
                                  <span className="rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                    BEST FIT
                                  </span>
                                )}
                                <span className="rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300 border border-white/10">
                                  {hero.availabilityStatus?.replace('_', ' ')}
                                </span>
                              </div>
                              <div className="mt-0.5 text-[11px] font-mono text-slate-400">
                                {isConflict
                                  ? rec.conflictReasons?.[0]
                                  : `Skills ${rec.scoreBreakdown?.skillScore ?? 0}/45 · Power ${rec.scoreBreakdown?.powerScore ?? 0}/25 · Ready ${rec.scoreBreakdown?.availabilityScore ?? 0}/20 · Load ${rec.scoreBreakdown?.workloadScore ?? 0}/10`}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <div
                              className={[
                                'font-mono text-sm font-black',
                                isConflict
                                  ? 'text-rose-400'
                                  : rec.fitScore >= 80
                                  ? 'text-emerald-400'
                                  : rec.fitScore >= 60
                                  ? 'text-cyan-400'
                                  : 'text-amber-400',
                              ].join(' ')}
                            >
                              {rec.fitScore}% MATCH
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              Power {hero.powerLevel}/100
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: POST-DEPLOYMENT TACTICAL HUD */}
            {step === 'deployed' && deployedMission && (
              <div className="space-y-4 py-1">
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                      isStandbyDeployment
                        ? 'border-amber-400/40 bg-amber-950/60 text-amber-400'
                        : 'border-emerald-400/40 bg-emerald-950/60 text-emerald-400'
                    }`}
                  >
                    {isStandbyDeployment ? (
                      <Clock className="h-7 w-7" />
                    ) : (
                      <CheckCircle2 className="h-7 w-7" />
                    )}
                  </div>
                  <h4 className="mt-2.5 text-xl font-black text-white font-heading">
                    {isStandbyDeployment
                      ? 'Mission Deployed to Standby!'
                      : 'Mission Active & Squad Deployed!'}
                  </h4>
                  <p className="mt-1 text-xs text-slate-300 max-w-md">
                    <span className="font-mono font-bold text-cyan-300">{deployedMission.codename}</span> is{' '}
                    {isStandbyDeployment
                      ? 'queued in Mission Control awaiting hero assignment.'
                      : `active in ${deployedMission.location}.`}
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-500/30 bg-slate-900/75 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-rose-300 border border-rose-500/30">
                        {deployedMission.threatLevel} threat
                      </span>
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-amber-300 border border-amber-500/30">
                        {deployedMission.priority}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-bold uppercase border ${
                          isStandbyDeployment
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        <Activity className="h-3 w-3 animate-pulse" />
                        {deployedMission.status}
                      </span>
                    </div>
                    <span className="font-mono text-slate-400">
                      Deadline: {new Date(deployedMission.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-mono">
                      <span className="text-slate-400">Operational Progress</span>
                      <span className="font-bold text-cyan-300">{deployedMission.progress || 0}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                        style={{ width: `${deployedMission.progress || 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                {isStandbyDeployment ? (
                  <div className="rounded-xl border border-dashed border-amber-500/30 bg-amber-950/15 p-4 text-center text-xs text-amber-200">
                    No heroes assigned yet. Open <strong>Mission Control</strong> to deploy heroes once operatives are available.
                  </div>
                ) : (
                  <div>
                    <h5 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
                      <Shield className="h-3.5 w-3.5 text-cyan-400" />
                      Deployed Operatives ({deployedMission.assignedHeroes?.length || 0})
                    </h5>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(deployedMission.assignedHeroes || []).map((h) => (
                        <div
                          key={h._id}
                          className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-slate-900/90 px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 animate-ping" />
                            <div>
                              <div className="text-sm font-bold text-white">{h.codename}</div>
                              <div className="font-mono text-[11px] text-slate-400">
                                Power {h.powerLevel}/100
                              </div>
                            </div>
                          </div>
                          <span className="rounded bg-cyan-950 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 border border-cyan-500/30">
                            ON MISSION
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {errorMessage && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="shrink-0 flex flex-col-reverse justify-between gap-2.5 border-t border-white/10 px-5 py-3.5 sm:flex-row sm:items-center sm:px-6">
            {step === 'configure' && (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="mission-config-form"
                  disabled={submitting || !isAuthenticated}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing Best-Fit Squad...
                    </>
                  ) : (
                    <>
                      Find Best-Fit Squad
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </>
            )}

            {step === 'select_squad' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage('');
                    setStep('configure');
                  }}
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleDeployMissionOnly}
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting && deployMode === 'only' ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Deploying Standby...
                      </>
                    ) : (
                      'Deploy Mission Only'
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmSquadDispatch}
                    disabled={submitting || selectedHeroIds.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting && deployMode === 'squad' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Dispatching Squad...
                      </>
                    ) : (
                      <>
                        Confirm & Dispatch Squad ({selectedHeroIds.length})
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {step === 'deployed' && deployedMission && (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5"
                >
                  Close
                </button>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/mission-control');
                    }}
                    className="rounded-xl border border-cyan-500/40 bg-slate-900 px-4 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-950/50"
                  >
                    Operations Board
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/missions/${deployedMission._id}`);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
                  >
                    {isStandbyDeployment ? 'Assign Heroes in Mission Control' : 'Open Live Mission Control'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
