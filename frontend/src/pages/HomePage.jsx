import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ChevronDown } from 'lucide-react';
import HeroActionBackground from '../components/home/HeroActionBackground';
import EmergencyBriefing from '../components/home/EmergencyBriefing';
import EmergencyCards from '../components/home/EmergencyCards';
import HeroSquadCards from '../components/home/HeroSquadCards';
import { getEmergencyById } from '../data/emergencies';

/**
 * Nexus Command Center Homepage with Compact Hero Layout & Visible Superhero Video.
 * Features:
 * - Natural Lenis inertia scroll depth
 * - Scroll-driven parallax heading & video scale
 * - Auto-scroll on emergency selection
 */
export default function HomePage() {
  const [selectedEmergencyId, setSelectedEmergencyId] = useState(null);
  const activeEmergency = getEmergencyById(selectedEmergencyId);
  const briefingRef = useRef(null);

  // Auto-scroll to tactical briefing when an emergency card is selected
  useEffect(() => {
    if (selectedEmergencyId && briefingRef.current) {
      setTimeout(() => {
        briefingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, [selectedEmergencyId]);

  return (
    <div className="relative min-h-screen bg-[#030712] selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* 1. Looping Superhero Team Action Video (A/B Crossfade Loop + Parallax Engine) */}
      <HeroActionBackground activeEmergency={activeEmergency} />

      {/* 2. Main Interactive Foreground Content */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col px-4 pt-4 pb-20 sm:px-6 sm:pt-6 sm:pb-24 lg:px-8">
        {/* Compact Hero Section */}
        <motion.section
          aria-labelledby="nexus-hero-heading"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mx-auto max-w-2xl text-center py-1"
        >
          {/* Tactical Omni-Defense Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-slate-950/70 px-3.5 py-0.5 text-[11px] font-mono font-semibold tracking-wider text-cyan-300 backdrop-blur-md shadow-lg">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" aria-hidden="true" />
            <Terminal className="h-3 w-3 text-cyan-400" />
            BAXTER COMMAND // OMNI-DEFENSE SYSTEM
          </div>

          {/* Compact, Sleek Title (Proportional & Non-Blocking) */}
          <h1
            id="nexus-hero-heading"
            className="mt-2 text-2xl font-black tracking-wider text-white sm:text-3xl lg:text-4xl font-heading leading-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]"
          >
            COMMAND THE{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.5)]">
              EXTRAORDINARY
            </span>
          </h1>

          <p className="mt-1 text-[11px] font-mono font-bold tracking-widest text-cyan-400 sm:text-xs drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            THE FANTASTIC FOUR VANGUARD · EARTH-616 COMMAND
          </p>

          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-300 sm:text-xs font-sans drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            Select an emergency sector below to deploy countermeasures and mobilize the superhero squad.
          </p>
        </motion.section>

        {/* Five Clean 3D Emergency Cards */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
          className="mt-6 sm:mt-8"
        >
          <EmergencyCards
            selectedId={selectedEmergencyId}
            onSelect={setSelectedEmergencyId}
          />
        </motion.div>

        {/* Dynamic Emergency Selection Transition & Mission Briefing */}
        <div ref={briefingRef}>
          <AnimatePresence mode="wait">
            {activeEmergency && (
              <motion.div
                key={activeEmergency.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.98 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="mt-8"
              >
                <EmergencyBriefing
                  emergency={activeEmergency}
                  onClear={() => setSelectedEmergencyId(null)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Scroll Indicator Prompt */}
        <div className="mt-8 flex flex-col items-center justify-center text-slate-500 text-[11px] font-mono">
          <span className="tracking-wider uppercase text-slate-400">Scroll for The Fantastic Four Operatives</span>
          <ChevronDown className="h-4 w-4 animate-bounce mt-1 text-cyan-400" />
        </div>

        {/* The Core Fantastic Four 4-Card Section (Simple & Tactical) */}
        <HeroSquadCards />
      </div>
    </div>
  );
}
