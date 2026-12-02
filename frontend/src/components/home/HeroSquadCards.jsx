import { memo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Shield, Flame, Dumbbell, ArrowUpRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { heroApi } from '../../api/heroApi';
import { useAuth } from '../../context/AuthContext';

/**
 * The Core Fantastic Four Roster Cards (Simple, Clean & Tactical).
 * Matches problem statement & backend database exactly.
 */
const FANTASTIC_FOUR_ROSTER = [
  {
    id: 'mister-fantastic',
    codename: 'Mister Fantastic',
    realName: 'Reed Richards',
    role: 'Science & Tactics',
    powerLevel: 92,
    accentColor: '#38BDF8',
    borderColor: 'hover:border-sky-400/60',
    image: '/images/heroes/mister-fantastic.jpg?v=3',
    icon: Compass,
    specialty: 'Tech Crisis & Strategy',
    badge: 'LEADER · TACTICS',
    bio: 'Master of strategic crisis coordination and scientific containment.',
  },
  {
    id: 'invisible-woman',
    codename: 'Invisible Woman',
    realName: 'Sue Storm Richards',
    role: 'Defense & Stealth',
    powerLevel: 94,
    accentColor: '#00E5FF',
    borderColor: 'hover:border-cyan-400/60',
    image: '/images/heroes/invisible-woman.jpg?v=3',
    icon: Shield,
    specialty: 'Perimeter Defense & Rescue',
    badge: 'DEFENSE · SHIELDS',
    bio: 'Capable of shielding entire sectors with impenetrable kinetic forcefields.',
  },
  {
    id: 'human-torch',
    codename: 'Human Torch',
    realName: 'Johnny Storm',
    role: 'Aerial Fire Support',
    powerLevel: 89,
    accentColor: '#F97316',
    borderColor: 'hover:border-orange-400/60',
    image: '/images/heroes/human-torch.jpg?v=3',
    icon: Flame,
    specialty: 'Fire Emergencies & Air Assault',
    badge: 'RAPID RESPONSE · AERIAL',
    bio: 'Supersonic responder specialized in aerial tracking and thermal neutralization.',
  },
  {
    id: 'the-thing',
    codename: 'The Thing',
    realName: 'Ben Grimm',
    role: 'Heavy Assault & Rescue',
    powerLevel: 91,
    accentColor: '#FB923C',
    borderColor: 'hover:border-amber-400/60',
    image: '/images/heroes/the-thing.jpg?v=3',
    icon: Dumbbell,
    specialty: 'Structural Collapses & Defense',
    badge: 'HEAVY IMPACT · MUSCLE',
    bio: 'Unmatched physical strength for earthquake containment and structural stabilization.',
  },
];

const STATUS_PILLS = {
  available: {
    label: 'AVAILABLE',
    pillClass: 'border-emerald-400/40 text-emerald-400',
    dotClass: 'bg-emerald-400 animate-pulse',
  },
  on_mission: {
    label: 'ON MISSION',
    pillClass: 'border-cyan-400/40 text-cyan-300',
    dotClass: 'bg-cyan-400 animate-ping',
  },
  resting: {
    label: 'RECOVERING',
    pillClass: 'border-amber-400/40 text-amber-300',
    dotClass: 'bg-amber-400',
  },
  unavailable: {
    label: 'UNAVAILABLE',
    pillClass: 'border-rose-400/40 text-rose-300',
    dotClass: 'bg-rose-400',
  },
};

const HeroSquadCards = memo(function HeroSquadCards() {
  const { isAuthenticated } = useAuth();
  const [liveHeroesByCodename, setLiveHeroesByCodename] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      setLiveHeroesByCodename({});
      return;
    }

    let isMounted = true;
    heroApi
      .getHeroes()
      .then((res) => {
        if (!isMounted || !Array.isArray(res?.data)) return;
        const map = {};
        res.data.forEach((h) => {
          map[h.codename] = h;
        });
        setLiveHeroesByCodename(map);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  return (
    <section aria-labelledby="squad-roster-heading" className="mt-16 w-full">
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-slate-950/70 px-3 py-0.5 text-[11px] font-mono font-semibold tracking-wider text-cyan-300 backdrop-blur-md">
          <Zap className="h-3 w-3 text-cyan-400" />
          ACTIVE DEPLOYMENT ROSTER
        </div>
        <h2 id="squad-roster-heading" className="mt-2 text-xl font-bold tracking-wider text-white sm:text-2xl font-heading">
          THE FANTASTIC FOUR OPERATIVES
        </h2>
        <p className="mt-1 max-w-lg text-xs text-slate-400 font-sans">
          Four elite operatives synchronized with Baxter Command for rapid crisis response.
        </p>
      </div>

      {/* 4 Clean Responsive Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FANTASTIC_FOUR_ROSTER.map((hero, idx) => {
          const IconComponent = hero.icon;
          const live = liveHeroesByCodename[hero.codename];
          const statusMeta =
            STATUS_PILLS[live?.availabilityStatus || 'available'] || STATUS_PILLS.available;
          const displayPower = live?.powerLevel ?? hero.powerLevel;

          return (
            <motion.div
              key={hero.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: idx * 0.1, ease: 'easeOut' }}
              whileHover={{ y: -5 }}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl transition-all duration-300 ${hero.borderColor}`}
              style={{
                boxShadow: '0 8px 30px -10px rgba(0,0,0,0.6)',
              }}
            >
              {/* Hero Character Image Header (Cropped directly from background for 100% sync!) */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <img
                  src={hero.image}
                  alt={hero.codename}
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-108 filter brightness-[0.9] contrast-[1.05]"
                  loading="lazy"
                />
                
                {/* Image Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                {/* Floating Availability Badge */}
                <div className="absolute top-2.5 right-2.5 z-10">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border bg-slate-950/80 px-2.5 py-0.5 text-[10px] font-mono font-semibold backdrop-blur-md shadow-md ${statusMeta.pillClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                    {statusMeta.label}
                  </span>
                </div>

                {/* Floating Icon Badge */}
                <div
                  className="absolute bottom-2.5 left-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-950/90 shadow-md backdrop-blur-md"
                  style={{ color: hero.accentColor }}
                >
                  <IconComponent className="h-4 w-4" />
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-4 pt-2">
                <div>
                  <div className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                    {hero.badge}
                  </div>

                  <h3 className="mt-0.5 text-base font-bold tracking-wide text-white font-heading">
                    {hero.codename}
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">
                    {hero.realName}
                  </p>

                  <p className="mt-2 text-xs text-slate-300 leading-relaxed font-sans line-clamp-2">
                    {hero.bio}
                  </p>
                </div>

                {/* Power Level & Dossier Link */}
                <div className="mt-4 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">POWER LEVEL</span>
                    <span className="font-bold text-white" style={{ color: hero.accentColor }}>
                      {displayPower} / 100
                    </span>
                  </div>

                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${displayPower}%`,
                        backgroundColor: hero.accentColor,
                      }}
                    />
                  </div>

                  <Link
                    to="/hero-network"
                    className="mt-3 flex items-center justify-between text-xs font-mono font-semibold text-slate-400 transition-colors group-hover:text-cyan-300"
                  >
                    <span>View Dossier</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
});

export default HeroSquadCards;
