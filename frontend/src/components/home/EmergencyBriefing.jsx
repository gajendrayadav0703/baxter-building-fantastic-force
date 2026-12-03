import { memo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Compass,
  Cpu,
  Crosshair,
  Flame,
  HeartPulse,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
  Waves,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  DURATION_OPTIONS,
  HERO_CAPABILITY_OPTIONS,
  PRIORITY_OPTIONS,
  SECTOR_OPTIONS,
  SQUAD_SIZE_OPTIONS,
  THREAT_LEVEL_OPTIONS,
  getPriorityMeta,
  getThreatMeta,
} from '../../data/emergencies';
import TacticalDispatchModal from './TacticalDispatchModal';

/**
 * 1. FIRE VISUALIZER (Thermal Vortex, Blazing Flame Core & Floating Embers)
 */
function FireVisualizer({ emergency }) {
  return (
    <div className="relative flex flex-col items-center justify-center my-2 h-36">
      {/* Thermal Corona Rings */}
      <motion.div
        animate={{ scale: [1, 1.18, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-28 h-28 rounded-full border border-orange-500/40"
        style={{ background: 'radial-gradient(circle, rgba(255,87,34,0.2) 0%, transparent 70%)' }}
      />
      <motion.div
        animate={{ scale: [1.1, 1.3, 1.1], opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        className="absolute w-36 h-36 rounded-full border border-dashed border-amber-500/30"
      />

      {/* Floating Ember Particles */}
      {[...Array(6)].map((_, i) => (
        <motion.span
          key={i}
          animate={{
            y: [-10, -55 - i * 8],
            x: [(i % 2 === 0 ? -1 : 1) * (i * 6), (i % 2 === 0 ? 1 : -1) * (i * 10)],
            opacity: [0, 1, 0],
            scale: [0.6, 1.2, 0.3],
          }}
          transition={{
            duration: 1.8 + i * 0.3,
            repeat: Infinity,
            delay: i * 0.25,
            ease: 'easeOut',
          }}
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#ff9800]"
        />
      ))}

      {/* Central Blazing Flame Core */}
      <motion.div
        animate={{ scale: [0.95, 1.08, 0.95], rotate: [-2, 2, -2] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-500/50 bg-gradient-to-tr from-orange-600/30 via-red-500/20 to-amber-400/30 shadow-[0_0_25px_rgba(255,87,34,0.6)] backdrop-blur-md"
      >
        <Flame className="h-9 w-9 text-orange-400 drop-shadow-[0_0_12px_rgba(255,152,0,0.8)]" />
      </motion.div>

      {/* Real-Time Telemetry Bar */}
      <span className="mt-2 text-[10px] font-mono tracking-widest text-orange-400 font-bold">
        CORE TEMP: 1840°F · THERMAL VORTEX ACTIVE
      </span>
    </div>
  );
}

/**
 * 2. FLOOD VISUALIZER (Hydro-Sonar Ripple Waves & Fluid Depth Surges)
 */
function FloodVisualizer({ emergency }) {
  return (
    <div className="relative flex flex-col items-center justify-center my-2 h-36 overflow-hidden">
      {/* Concentric Expanding Hydro-Ripples */}
      {[0, 0.6, 1.2].map((delay, idx) => (
        <motion.div
          key={idx}
          animate={{
            scale: [0.5, 1.6],
            opacity: [0.8, 0],
          }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            delay: delay,
            ease: 'easeOut',
          }}
          className="absolute w-24 h-24 rounded-full border-2 border-cyan-400/50"
        />
      ))}

      {/* Flowing Water Wave SVG Simulation */}
      <div className="absolute inset-x-4 bottom-7 h-10 overflow-hidden opacity-40">
        <motion.svg
          animate={{ x: [-40, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          viewBox="0 0 400 40"
          className="w-[500px] h-full"
        >
          <path
            d="M 0 20 Q 25 5 50 20 T 100 20 T 150 20 T 200 20 T 250 20 T 300 20 T 350 20 T 400 20 V 40 H 0 Z"
            fill="rgba(0, 229, 255, 0.4)"
          />
        </motion.svg>
      </div>

      {/* Central Aquatic Hydro Core */}
      <motion.div
        animate={{ y: [-3, 3, -3] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/50 bg-cyan-950/50 shadow-[0_0_25px_rgba(0,229,255,0.5)] backdrop-blur-md"
      >
        <Waves className="h-9 w-9 text-cyan-300 drop-shadow-[0_0_12px_rgba(0,229,255,0.8)]" />
      </motion.div>

      {/* Real-Time Telemetry Bar */}
      <span className="mt-2 text-[10px] font-mono tracking-widest text-cyan-300 font-bold z-10">
        WATER DEPTH: 14.2M · SURGE RATE: +0.8M/H
      </span>
    </div>
  );
}

/**
 * 3. CITY ATTACK VISUALIZER (Tactical Radar Sweep, Crosshair Target Lock & Blinking Hostiles)
 */
function AttackVisualizer({ emergency }) {
  return (
    <div className="relative flex flex-col items-center justify-center my-2 h-36">
      {/* Tactical Radar Grid Rings */}
      <div className="absolute w-32 h-32 rounded-full border border-violet-500/30" />
      <div className="absolute w-20 h-20 rounded-full border border-violet-500/40" />

      {/* 360-Degree Rotating Radar Sweep Beam */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        className="absolute w-32 h-32 rounded-full flex items-center justify-center pointer-events-none"
      >
        <div className="w-1/2 h-[1.5px] bg-gradient-to-r from-transparent to-rose-500 self-center origin-right shadow-[0_0_8px_#f43f5e]" />
      </motion.div>

      {/* Blinking Hostile Threat Blips */}
      <motion.span
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
        className="absolute top-8 left-14 h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"
      />
      <motion.span
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
        className="absolute bottom-10 right-14 h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"
      />

      {/* Central Crosshair Lock Target */}
      <motion.div
        animate={{ scale: [0.96, 1.05, 0.96] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/50 bg-violet-950/50 shadow-[0_0_25px_rgba(139,92,246,0.5)] backdrop-blur-md"
      >
        <Crosshair className="h-9 w-9 text-violet-300 drop-shadow-[0_0_12px_rgba(139,92,246,0.8)]" />
      </motion.div>

      {/* Real-Time Telemetry Bar */}
      <span className="mt-2 text-[10px] font-mono tracking-widest text-rose-400 font-bold">
        GRID: SECTOR-07 · HOSTILE THREATS DETECTED: 8
      </span>
    </div>
  );
}

/**
 * 4. MEDICAL VISUALIZER (Live Heartbeat ECG Oscilloscope Lifeline & Bio-Telemetry)
 */
function MedicalVisualizer({ emergency }) {
  return (
    <div className="relative flex flex-col items-center justify-center my-2 h-36 overflow-hidden">
      {/* Animated ECG Pulse Waveform SVG */}
      <div className="absolute inset-x-2 h-14 flex items-center justify-center opacity-60">
        <svg viewBox="0 0 300 60" className="w-full h-full">
          <motion.path
            d="M 0 30 L 70 30 L 85 10 L 100 50 L 115 20 L 130 35 L 140 30 L 300 30"
            fill="none"
            stroke="#10B981"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.3 }}
            animate={{ pathLength: [0, 1, 1], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>

      {/* Expanding Vital Sign Waves */}
      <motion.div
        animate={{ scale: [0.8, 1.3], opacity: [0.6, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
        className="absolute w-20 h-20 rounded-full border border-emerald-400/40"
      />

      {/* Central Bio-Vital Monitor Core */}
      <motion.div
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/50 bg-emerald-950/50 shadow-[0_0_25px_rgba(16,185,129,0.5)] backdrop-blur-md"
      >
        <HeartPulse className="h-9 w-9 text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
      </motion.div>

      {/* Real-Time Telemetry Bar */}
      <span className="mt-2 text-[10px] font-mono tracking-widest text-emerald-400 font-bold z-10">
        VITALS: 124 BPM · SPO2: 96% · TRIAGE: CRITICAL
      </span>
    </div>
  );
}

/**
 * 5. TECH CRISIS VISUALIZER (Cyber Circuit Grid, Streaming Hex Matrix & Quantum Core)
 */
function TechVisualizer({ emergency }) {
  return (
    <div className="relative flex flex-col items-center justify-center my-2 h-36 overflow-hidden">
      {/* Streaming Cyber Hex Codes */}
      <motion.div
        animate={{ y: [-15, 15] }}
        transition={{ duration: 2.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        className="absolute inset-0 flex items-center justify-between px-6 text-[9px] font-mono text-cyan-400/30 select-none pointer-events-none"
      >
        <div>
          <div>0x7F4B</div>
          <div>ERR_CYBER</div>
          <div>01101011</div>
        </div>
        <div className="text-right">
          <div>QUANTUM</div>
          <div>MEM_LEAK</div>
          <div>NODE_SYNC</div>
        </div>
      </motion.div>

      {/* Rotating Quantum Hexagon Core */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        className="absolute w-28 h-28 rounded-full border border-cyan-400/30 border-dashed"
      />

      {/* Central Quantum Neural CPU Core */}
      <motion.div
        animate={{ rotate: [-8, 8, -8], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/50 bg-cyan-950/60 shadow-[0_0_25px_rgba(34,211,238,0.5)] backdrop-blur-md"
      >
        <Cpu className="h-9 w-9 text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
      </motion.div>

      {/* Real-Time Telemetry Bar */}
      <span className="mt-2 text-[10px] font-mono tracking-widest text-cyan-300 font-bold z-10">
        FIREWALL BREACH: LEVEL 4 · DATA RECOVERY: 42%
      </span>
    </div>
  );
}

/**
 * 6. CUSTOM MISSION VISUALIZER (Freeform Nexus Tactical Core)
 */
function CustomVisualizer() {
  return (
    <div className="relative flex flex-col items-center justify-center my-2 h-36 overflow-hidden">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        className="absolute w-32 h-32 rounded-full border border-dashed border-amber-400/45"
      />
      <motion.div
        animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-24 h-24 rounded-full border border-cyan-400/40"
      />
      <motion.div
        animate={{ scale: [0.96, 1.06, 0.96] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/55 bg-amber-950/50 shadow-[0_0_25px_rgba(245,158,11,0.45)] backdrop-blur-md"
      >
        <Sparkles className="h-9 w-9 text-amber-300 drop-shadow-[0_0_12px_rgba(245,158,11,0.85)]" />
      </motion.div>
      <span className="mt-2 text-[10px] font-mono tracking-widest text-amber-300 font-bold z-10">
        FREEFORM PROTOCOL · CUSTOM PARAMETERS
      </span>
    </div>
  );
}

/**
 * Dispatcher for Specialized Elemental Visualizers.
 */
function HologramVisualizer({ emergency }) {
  switch (emergency.id) {
    case 'fire':
      return <FireVisualizer emergency={emergency} />;
    case 'flood':
      return <FloodVisualizer emergency={emergency} />;
    case 'attack':
      return <AttackVisualizer emergency={emergency} />;
    case 'medical':
      return <MedicalVisualizer emergency={emergency} />;
    case 'tech':
      return <TechVisualizer emergency={emergency} />;
    case 'other':
      return <CustomVisualizer />;
    default:
      return <FireVisualizer emergency={emergency} />;
  }
}

/**
 * High-Tech Tactical Hologram Frame with Unique Elemental Visualizers.
 */
function ElementalHologram({ emergency }) {
  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/20 bg-slate-950/80 p-5 shadow-2xl backdrop-blur-xl flex flex-col justify-between"
      style={{
        boxShadow: `0 0 35px -10px ${emergency.accentHex}44`,
      }}
    >
      {/* Background Ambient Radial Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${emergency.accentHex}55, transparent 75%)`,
        }}
        aria-hidden="true"
      />

      {/* Tactical HUD Scanlines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)',
          backgroundSize: '100% 4px',
        }}
        aria-hidden="true"
      />

      {/* Top HUD Header */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono font-semibold tracking-wider text-slate-300">
        <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 border border-white/15 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full animate-ping" style={{ backgroundColor: emergency.accentHex }} />
          TACTICAL RADAR // {emergency.id.toUpperCase()}
        </span>
        <span className="text-slate-300 bg-black/60 px-3 py-1 rounded-full border border-white/15">
          {emergency.protocolCode}
        </span>
      </div>

      {/* Unique Dynamic Center Elemental Visualizer */}
      <div className="relative z-10 w-full flex items-center justify-center">
        <HologramVisualizer emergency={emergency} />
      </div>

      {/* Bottom HUD Metadata */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-300">
        <span className="bg-black/60 px-3 py-1 rounded-md border border-white/10">
          SECTOR: {emergency.id.toUpperCase()}-01
        </span>
        <span className="bg-black/60 px-3 py-1 rounded-md border border-white/10 font-bold" style={{ color: emergency.accentHex }}>
          STATUS: ENGAGED
        </span>
      </div>
    </div>
  );
}

/**
 * Mission Briefing with rich tactical metadata and animated actions.
 */
export default function EmergencyBriefing({ emergency, onClear }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const isCommander = isAuthenticated && user?.role === 'commander';
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [validationError, setValidationError] = useState('');

  const buildInitialConfig = (emg) => ({
    title: emg?.isCustom ? '' : `${emg?.title || 'Tactical'}: Tactical Response`,
    codename: emg?.isCustom
      ? `OP: CUSTOM-${Math.floor(100 + Math.random() * 900)}`
      : '',
    description: emg?.isCustom ? '' : emg?.summary || '',
    threatLevel: emg?.defaultThreatKey || 'high',
    priority: emg?.defaultPriorityKey || 'urgent',
    requiredTeamSize: emg?.defaultTeamSize || 2,
    location: emg?.defaultLocation || SECTOR_OPTIONS[0],
    durationHours: emg?.defaultDurationHours || 4,
    minPowerLevel: emg?.defaultMinPower || 85,
    requiredSkills: emg?.requiredSkills || [],
  });

  const [missionConfig, setMissionConfig] = useState(() => buildInitialConfig(emergency));

  useEffect(() => {
    if (!emergency) return;
    setValidationError('');
    setCustomSkillInput('');
    setMissionConfig(buildInitialConfig(emergency));
  }, [emergency]);

  const handleThreatChange = (nextThreat) => {
    const meta = getThreatMeta(nextThreat);
    setMissionConfig((prev) => ({
      ...prev,
      threatLevel: nextThreat,
      minPowerLevel: meta.minPower,
    }));
  };

  const toggleRequiredSkill = (skillName) => {
    setMissionConfig((prev) => {
      const exists = prev.requiredSkills.includes(skillName);
      const next = exists
        ? prev.requiredSkills.filter((s) => s !== skillName)
        : [...prev.requiredSkills, skillName];
      return { ...prev, requiredSkills: next };
    });
  };

  const handleAddCustomSkill = () => {
    const cleaned = customSkillInput.trim();
    if (!cleaned) return;
    setMissionConfig((prev) => ({
      ...prev,
      requiredSkills: prev.requiredSkills.includes(cleaned)
        ? prev.requiredSkills
        : [...prev.requiredSkills, cleaned],
    }));
    setCustomSkillInput('');
  };

  const handleOpenDispatch = () => {
    if (emergency?.isCustom) {
      if (!missionConfig.title.trim()) {
        setValidationError('Please enter a Mission Title before launching your custom operation.');
        return;
      }
      if (!missionConfig.codename.trim()) {
        setValidationError('Please provide an Operation Codename.');
        return;
      }
    }
    setValidationError('');
    setDispatchModalOpen(true);
  };

  if (!emergency) {
    return (
      <section
        aria-live="polite"
        className="mt-8 rounded-2xl border border-dashed border-white/15 bg-slate-900/40 px-6 py-8 text-center backdrop-blur-sm"
      >
        <p className="text-sm font-medium text-slate-400 sm:text-base">
          Choose an emergency card above to activate countermeasures and launch response protocols.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-live="polite"
      className="mt-8 overflow-hidden rounded-3xl border bg-slate-900/80 p-6 shadow-2xl backdrop-blur-2xl transition-all duration-500 sm:p-8"
      style={{
        borderColor: `${emergency.accentHex}55`,
        boxShadow: `0 0 45px -10px ${emergency.accentHex}33`,
      }}
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Specialized Elemental Radar HUD */}
        <div className="lg:col-span-5">
          <ElementalHologram emergency={emergency} />
        </div>

        {/* Right: Mission Requirements & Action Suite */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={[
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wider backdrop-blur-md',
                emergency.accentBadgeClass,
              ].join(' ')}
            >
              <Sparkles className="h-3 w-3" />
              {emergency.protocolCode}
            </span>

            <button
              type="button"
              onClick={onClear}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Selection
            </button>
          </div>

          <h3 className="mt-4 text-2xl font-black text-white sm:text-3xl font-heading">
            {emergency.title} — Tactical Protocol
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base font-sans">
            {emergency.summary}
          </p>

          {/* Operational Status: Editable Dropdowns for Commander, Read-Only Cards for Hero/Operator/Guest */}
          {isCommander ? (
            <>
              {emergency.isCustom && (
                <div className="mt-5 space-y-3 rounded-2xl border border-amber-400/30 bg-slate-950/70 p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="briefing-custom-title"
                        className="block text-[11px] font-mono uppercase tracking-wider text-amber-300"
                      >
                        Custom Mission Title *
                      </label>
                      <input
                        id="briefing-custom-title"
                        type="text"
                        placeholder="e.g. Subterranean Rift Containment"
                        value={missionConfig.title}
                        onChange={(e) => {
                          setValidationError('');
                          setMissionConfig((prev) => ({ ...prev, title: e.target.value }));
                        }}
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm font-semibold text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="briefing-custom-codename"
                        className="block text-[11px] font-mono uppercase tracking-wider text-amber-300"
                      >
                        Operation Codename *
                      </label>
                      <input
                        id="briefing-custom-codename"
                        type="text"
                        placeholder="OP: CUSTOM-101"
                        value={missionConfig.codename}
                        onChange={(e) => {
                          setValidationError('');
                          setMissionConfig((prev) => ({
                            ...prev,
                            codename: e.target.value.toUpperCase(),
                          }));
                        }}
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 font-mono text-sm font-bold uppercase text-cyan-300 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="briefing-custom-description"
                      className="block text-[11px] font-mono uppercase tracking-wider text-slate-400"
                    >
                      Tactical Brief / Objectives
                    </label>
                    <textarea
                      id="briefing-custom-description"
                      rows={2}
                      placeholder="Describe the crisis scenario, sector hazards, and mission objective..."
                      value={missionConfig.description}
                      onChange={(e) =>
                        setMissionConfig((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-slate-950/75 p-3.5 transition focus-within:border-cyan-400/60">
                  <label
                    htmlFor="briefing-threat-select"
                    className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    Threat Level
                  </label>
                  <select
                    id="briefing-threat-select"
                    value={missionConfig.threatLevel}
                    onChange={(e) => handleThreatChange(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-2 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                  >
                    {THREAT_LEVEL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-2xl border border-white/15 bg-slate-950/75 p-3.5 transition focus-within:border-cyan-400/60">
                  <label
                    htmlFor="briefing-priority-select"
                    className="block text-[11px] font-mono uppercase tracking-wider text-slate-400"
                  >
                    Response Priority
                  </label>
                  <select
                    id="briefing-priority-select"
                    value={missionConfig.priority}
                    onChange={(e) =>
                      setMissionConfig((prev) => ({ ...prev, priority: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-2 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                  >
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-2xl border border-white/15 bg-slate-950/75 p-3.5 transition focus-within:border-cyan-400/60">
                  <label
                    htmlFor="briefing-squad-select"
                    className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400"
                  >
                    <Users className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
                    Squad Size
                  </label>
                  <select
                    id="briefing-squad-select"
                    value={missionConfig.requiredTeamSize}
                    onChange={(e) =>
                      setMissionConfig((prev) => ({
                        ...prev,
                        requiredTeamSize: Number(e.target.value),
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-2 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                  >
                    {SQUAD_SIZE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sector & Duration Row */}
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5">
                  <label
                    htmlFor="briefing-sector-select"
                    className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400"
                  >
                    <Compass className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    Target Sector
                  </label>
                  {emergency.isCustom ? (
                    <input
                      id="briefing-sector-select"
                      type="text"
                      list="custom-sector-suggestions"
                      placeholder="Enter any city, district, or sector..."
                      value={missionConfig.location}
                      onChange={(e) =>
                        setMissionConfig((prev) => ({ ...prev, location: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                  ) : (
                    <select
                      id="briefing-sector-select"
                      value={missionConfig.location}
                      onChange={(e) =>
                        setMissionConfig((prev) => ({ ...prev, location: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 focus:border-cyan-400 focus:outline-none cursor-pointer"
                    >
                      {SECTOR_OPTIONS.map((sec) => (
                        <option key={sec} value={sec} className="bg-slate-900 text-white">
                          {sec}
                        </option>
                      ))}
                    </select>
                  )}
                  <datalist id="custom-sector-suggestions">
                    {SECTOR_OPTIONS.map((sec) => (
                      <option key={sec} value={sec} />
                    ))}
                  </datalist>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5">
                  <label
                    htmlFor="briefing-duration-select"
                    className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400"
                  >
                    <Clock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    Operation Window
                  </label>
                  <select
                    id="briefing-duration-select"
                    value={missionConfig.durationHours}
                    onChange={(e) =>
                      setMissionConfig((prev) => ({
                        ...prev,
                        durationHours: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:border-cyan-400 focus:outline-none cursor-pointer"
                  >
                    {DURATION_OPTIONS.map((dur) => (
                      <option key={dur.value} value={dur.value} className="bg-slate-900 text-white">
                        {dur.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <ShieldAlert className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  Default Threat Level
                </div>
                <p className="mt-1 text-base font-bold text-white">
                  {getThreatMeta(emergency.defaultThreatKey).label}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <div className="text-xs font-medium text-slate-400">Response Priority</div>
                <p className="mt-1 text-base font-bold text-white">
                  {getPriorityMeta(emergency.defaultPriorityKey).label}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Users className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
                  Recommended Squad
                </div>
                <p className="mt-1 text-base font-bold text-white">{emergency.recommendedSquad}</p>
              </div>
            </div>
          )}

          {/* Required Capabilities */}
          <div className="mt-5">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
              {emergency.isCustom && isCommander
                ? 'Select Required Capabilities (Click to Toggle)'
                : 'Required Capabilities'}
            </p>
            {emergency.isCustom && isCommander ? (
              <div className="mt-2 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {Array.from(
                    new Set([...HERO_CAPABILITY_OPTIONS, ...missionConfig.requiredSkills])
                  ).map((skill) => {
                    const active = missionConfig.requiredSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleRequiredSkill(skill)}
                        className={[
                          'rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer',
                          active
                            ? 'border-amber-400/70 bg-amber-500/20 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                            : 'border-white/10 bg-slate-950/70 text-slate-400 hover:border-white/25 hover:text-slate-200',
                        ].join(' ')}
                      >
                        {active ? '✓ ' : '+ '}
                        {skill}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add another custom capability..."
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSkill();
                      }
                    }}
                    className="flex-1 rounded-lg border border-white/10 bg-slate-950/80 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSkill}
                    className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    + Add Skill
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {emergency.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-1.5 text-xs font-medium text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {validationError && (
            <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs font-medium text-rose-200">
              {validationError}
            </p>
          )}

          {/* Primary Action Buttons (Role-Aware) */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {isCommander ? (
              <button
                type="button"
                onClick={handleOpenDispatch}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-cyan-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:w-auto cursor-pointer"
              >
                Dispatch Squad & Launch Mission
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : user?.role === 'hero' ? (
              <button
                type="button"
                onClick={() => navigate('/hero-dashboard')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition-all duration-200 hover:-translate-y-0.5 sm:w-auto cursor-pointer"
              >
                View My Assigned Missions
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : user?.role === 'operator' ? (
              <button
                type="button"
                onClick={() => navigate('/operator-dashboard')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 sm:w-auto cursor-pointer"
              >
                Open Live Surveillance Deck
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition-all duration-200 hover:-translate-y-0.5 sm:w-auto cursor-pointer"
              >
                Sign In to Dispatch
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/hero-network')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-950/80 px-5 py-3.5 text-sm font-semibold text-slate-300 transition-colors hover:border-violet-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:w-auto"
            >
              Review Superhero Roster
            </button>
          </div>

          {!isCommander && (
            <p className="mt-3 text-[11px] font-mono text-slate-400">
              Read-only protocol briefing · Only Commander clearance can configure and dispatch missions.
            </p>
          )}
        </div>
      </div>

      {/* Autonomous Squad Recommendation & Tactical Dispatch Modal (Commander Only) */}
      {isCommander && (
        <TacticalDispatchModal
          isOpen={dispatchModalOpen}
          onClose={() => setDispatchModalOpen(false)}
          emergency={emergency}
          initialConfig={missionConfig}
        />
      )}
    </section>
  );
}
