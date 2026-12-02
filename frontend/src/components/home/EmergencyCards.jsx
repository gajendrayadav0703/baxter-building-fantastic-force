import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Atom, CheckCircle2, Cross, Flame, Shield, Sparkles, Waves } from 'lucide-react';
import { EMERGENCIES } from '../../data/emergencies';

const ICON_MAP = {
  Flame,
  Waves,
  Shield,
  Cross,
  Atom,
};

/**
 * High-Tech Frosted Glass Emergency Card (Zero stock photos).
 * Floats cleanly above the moving curtain video with 3D spring tilt physics and glowing elemental borders.
 */
function FrostedGlassCard({ emergency, isSelected, isDimmed, onSelect, onKeyDown, buttonRef }) {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const IconComponent = ICON_MAP[emergency.iconName] || Shield;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotX = -((y - centerY) / centerY) * 12;
    const rotY = ((x - centerX) / centerX) * 12;
    setRotate({ x: rotX, y: rotY });
  };

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      aria-pressed={isSelected}
      aria-label={`${emergency.title}: ${emergency.subtitle}`}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setRotate({ x: 0, y: 0 });
      }}
      animate={{
        rotateX: isHovered ? rotate.x : 0,
        rotateY: isHovered ? rotate.y : 0,
        scale: isSelected ? 1.05 : isHovered ? 1.03 : 1,
        y: isSelected ? -8 : isHovered ? -5 : 0,
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      style={{
        transformStyle: 'preserve-3d',
        perspective: 900,
      }}
      className={[
        'group relative flex min-h-[220px] flex-col justify-between rounded-3xl border p-5 text-left',
        'overflow-hidden shadow-2xl transition-all duration-300 backdrop-blur-xl',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950',
        isSelected
          ? 'border-white/60 bg-slate-900/75 shadow-[0_0_35px_rgba(255,255,255,0.2)] ring-2 ring-white/30'
          : isHovered
          ? 'border-white/35 bg-slate-900/60 shadow-xl'
          : 'border-white/10 bg-slate-950/60',
        isDimmed ? 'opacity-65 hover:opacity-100' : 'opacity-100',
      ].join(' ')}
    >
      {/* 1. Ambient Background Glow Matching Emergency Element */}
      <div
        className="pointer-events-none absolute -inset-1 rounded-3xl opacity-20 transition-opacity duration-500 group-hover:opacity-60"
        style={{
          background: `radial-gradient(circle at 50% 20%, ${emergency.accentHex}44, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* 2. Interactive Cursor Spotlight */}
      {isHovered && (
        <div
          className="pointer-events-none absolute -inset-px rounded-3xl transition-opacity duration-300"
          style={{
            background: `radial-gradient(180px circle at ${mousePos.x}px ${mousePos.y}px, ${emergency.accentHex}35, transparent 80%)`,
          }}
          aria-hidden="true"
        />
      )}

      {/* 3. Top Header: Glowing Icon & Code */}
      <div
        className="relative z-10 flex w-full items-start justify-between"
        style={{ transform: 'translateZ(25px)' }}
      >
        <div
          className={[
            'flex h-12 w-12 items-center justify-center rounded-2xl border backdrop-blur-md transition-all duration-300',
            emergency.iconBoxClass,
            isHovered ? 'scale-110 shadow-lg' : '',
          ].join(' ')}
          style={{
            boxShadow: isHovered || isSelected ? `0 0 22px ${emergency.accentHex}88` : undefined,
          }}
        >
          <IconComponent className="h-6 w-6" aria-hidden="true" />
        </div>

        {isSelected ? (
          <span
            className={[
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-md shadow-md',
              emergency.accentBadgeClass,
            ].join(' ')}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Engaged
          </span>
        ) : (
          <span className="text-[10px] font-mono font-semibold tracking-wider text-slate-400 bg-black/40 px-2 py-0.5 rounded-md border border-white/10">
            {emergency.protocolCode.split('//')[0].trim()}
          </span>
        )}
      </div>

      {/* 4. Title & Subtitle */}
      <div
        className="relative z-10 w-full mt-4"
        style={{ transform: 'translateZ(30px)' }}
      >
        <h2 className="text-lg font-black tracking-wide text-white drop-shadow-md font-heading group-hover:text-cyan-200 transition-colors">
          {emergency.title}
        </h2>
        <p className="mt-1 text-xs font-medium text-slate-300 group-hover:text-white transition-colors">
          {emergency.subtitle}
        </p>

        {/* Dynamic Energy Bar */}
        <div
          className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: isSelected ? '100%' : isHovered ? '80%' : '35%',
              backgroundColor: emergency.accentHex,
              boxShadow: `0 0 14px ${emergency.accentHex}`,
            }}
          />
        </div>
      </div>
    </motion.button>
  );
}

/**
 * Interactive 3D Grid of Five Clean Emergency Cards.
 */
export default function EmergencyCards({ selectedId, onSelect }) {
  const hasSelection = Boolean(selectedId);
  const buttonRefs = useRef([]);

  const handleKeyDown = (event, index) => {
    const total = EMERGENCIES.length;
    let nextIndex = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % total;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section aria-label="Emergency type selection" className="w-full">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {EMERGENCIES.map((emergency, index) => {
          const isSelected = selectedId === emergency.id;
          const isDimmed = hasSelection && !isSelected;

          return (
            <FrostedGlassCard
              key={emergency.id}
              emergency={emergency}
              isSelected={isSelected}
              isDimmed={isDimmed}
              onSelect={() => onSelect(isSelected ? null : emergency.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              buttonRef={(el) => {
                buttonRefs.current[index] = el;
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
