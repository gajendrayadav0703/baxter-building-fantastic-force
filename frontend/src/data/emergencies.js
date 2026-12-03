export const THREAT_LEVEL_OPTIONS = [
  { value: 'low', label: 'Low Threat', minPower: 65, badgeClass: 'text-emerald-300' },
  { value: 'moderate', label: 'Moderate Threat', minPower: 75, badgeClass: 'text-amber-300' },
  { value: 'high', label: 'High Threat', minPower: 85, badgeClass: 'text-orange-400' },
  { value: 'omega', label: 'Omega Level', minPower: 92, badgeClass: 'text-rose-400' },
];

export const PRIORITY_OPTIONS = [
  { value: 'routine', label: 'Routine', badgeClass: 'text-slate-300' },
  { value: 'urgent', label: 'Urgent', badgeClass: 'text-amber-300' },
  { value: 'critical', label: 'Critical', badgeClass: 'text-rose-400' },
];

export const SQUAD_SIZE_OPTIONS = [
  { value: 1, label: '1 Hero' },
  { value: 2, label: '2 Heroes' },
  { value: 3, label: '3 Heroes' },
  { value: 4, label: '4 Heroes (Full Squad)' },
];

export const DURATION_OPTIONS = [
  { value: 2, label: '2 Hours (Rapid Response)' },
  { value: 4, label: '4 Hours (Standard Window)' },
  { value: 6, label: '6 Hours (Extended Ops)' },
  { value: 8, label: '8 Hours (Sector Lockdown)' },
  { value: 12, label: '12 Hours (Full Siege)' },
];

export const SECTOR_OPTIONS = [
  'Manhattan, New York City',
  'Midtown East, Manhattan',
  'Brooklyn Bridge, East River',
  'Financial District, Lower Manhattan',
  'Queens Industrial Grid',
  'Baxter Perimeter Sector',
];

export const EMERGENCIES = [
  {
    id: 'fire',
    title: 'FIRE EMERGENCY',
    subtitle: 'Contain the Blaze',
    iconName: 'Flame',
    accentHex: '#FF5722',
    accentBadgeClass: 'bg-[#FF5722]/20 text-[#FF7043] border-[#FF5722]/50',
    activeCardClass:
      'border-[#FF5722] bg-[#1a0f0a]/90 shadow-[0_0_35px_rgba(255,87,34,0.45)] ring-2 ring-[#FF5722]',
    iconBoxClass: 'bg-[#FF5722]/25 text-[#FF7043] border-[#FF5722]/40',
    bgImage:
      'https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&w=800&q=80',
    glowGradient:
      'radial-gradient(circle at 50% 25%, rgba(255, 87, 34, 0.35), rgba(180, 40, 10, 0.15) 48%, rgba(3, 7, 18, 0) 78%)',
    protocolCode: 'NEXUS-01 // THERMAL RESPONSE',
    summary:
      'Deploy heat-resistant containment units, establish aerial evacuation corridors, and protect nearby civilian blocks.',
    threatLevel: 'High',
    priority: 'Critical',
    recommendedSquad: '2 Heroes',
    defaultThreatKey: 'high',
    defaultPriorityKey: 'critical',
    defaultTeamSize: 2,
    defaultMinPower: 85,
    defaultDurationHours: 4,
    defaultLocation: 'Midtown East, Manhattan',
    requiredSkills: ['Pyrokinesis', 'Thermal Dissipation', 'Supersonic Flight'],
  },
  {
    id: 'flood',
    title: 'FLOOD RESCUE',
    subtitle: 'Save Lives',
    iconName: 'Waves',
    accentHex: '#00E5FF',
    accentBadgeClass: 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/50',
    activeCardClass:
      'border-[#00E5FF] bg-[#051525]/90 shadow-[0_0_35px_rgba(0,229,255,0.45)] ring-2 ring-[#00E5FF]',
    iconBoxClass: 'bg-[#00E5FF]/25 text-[#00E5FF] border-[#00E5FF]/40',
    bgImage:
      'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80',
    glowGradient:
      'radial-gradient(circle at 50% 25%, rgba(0, 229, 255, 0.30), rgba(0, 100, 200, 0.15) 48%, rgba(3, 7, 18, 0) 78%)',
    protocolCode: 'NEXUS-02 // AQUATIC EXTRACTION',
    summary:
      'Coordinate rapid water-level extraction, stabilize flood barriers, and guide stranded districts to high-ground shelters.',
    threatLevel: 'High',
    priority: 'Urgent',
    recommendedSquad: '2 Heroes',
    defaultThreatKey: 'high',
    defaultPriorityKey: 'urgent',
    defaultTeamSize: 2,
    defaultMinPower: 85,
    defaultDurationHours: 4,
    defaultLocation: 'Brooklyn Bridge, East River',
    requiredSkills: ['Force Field Barrier', 'Structural Stabilization', 'Hostage Protection'],
  },
  {
    id: 'attack',
    title: 'CITY UNDER ATTACK',
    subtitle: 'Defend the City',
    iconName: 'Shield',
    accentHex: '#B37DFF',
    accentBadgeClass: 'bg-[#B37DFF]/20 text-[#D4B3FF] border-[#B37DFF]/50',
    activeCardClass:
      'border-[#B37DFF] bg-[#150a25]/90 shadow-[0_0_35px_rgba(179,125,255,0.45)] ring-2 ring-[#B37DFF]',
    iconBoxClass: 'bg-[#B37DFF]/25 text-[#D4B3FF] border-[#B37DFF]/40',
    bgImage:
      'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80',
    glowGradient:
      'radial-gradient(circle at 50% 25%, rgba(179, 125, 255, 0.35), rgba(90, 30, 190, 0.16) 48%, rgba(3, 7, 18, 0) 78%)',
    protocolCode: 'NEXUS-03 // PERIMETER DEFENSE',
    summary:
      'Raise sector defense shields, neutralize hostile threats at the perimeter, and maintain command synchronization.',
    threatLevel: 'Omega Level',
    priority: 'Critical',
    recommendedSquad: '3 Heroes',
    defaultThreatKey: 'omega',
    defaultPriorityKey: 'critical',
    defaultTeamSize: 3,
    defaultMinPower: 90,
    defaultDurationHours: 6,
    defaultLocation: 'Manhattan, New York City',
    requiredSkills: ['Superhuman Strength', 'Force Field Barrier', 'Tactical Planning'],
  },
  {
    id: 'medical',
    title: 'MEDICAL EMERGENCY',
    subtitle: 'Provide Aid',
    iconName: 'Cross',
    accentHex: '#00E676',
    accentBadgeClass: 'bg-[#00E676]/20 text-[#69F0AE] border-[#00E676]/50',
    activeCardClass:
      'border-[#00E676] bg-[#051c10]/90 shadow-[0_0_35px_rgba(0,230,118,0.45)] ring-2 ring-[#00E676]',
    iconBoxClass: 'bg-[#00E676]/25 text-[#69F0AE] border-[#00E676]/40',
    bgImage:
      'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    glowGradient:
      'radial-gradient(circle at 50% 25%, rgba(0, 230, 118, 0.28), rgba(0, 120, 60, 0.12) 48%, rgba(3, 7, 18, 0) 78%)',
    protocolCode: 'NEXUS-04 // RAPID BIO-AID',
    summary:
      'Dispatch field triage specialists, secure clean medical transit lanes, and support regional hospital networks.',
    threatLevel: 'Moderate',
    priority: 'Urgent',
    recommendedSquad: '2 Heroes',
    defaultThreatKey: 'moderate',
    defaultPriorityKey: 'urgent',
    defaultTeamSize: 2,
    defaultMinPower: 75,
    defaultDurationHours: 4,
    defaultLocation: 'Manhattan, New York City',
    requiredSkills: ['Hostage Protection', 'Force Field Barrier', 'Stealth Invisibility'],
  },
  {
    id: 'tech',
    title: 'TECH CRISIS',
    subtitle: 'Stabilize Systems',
    iconName: 'Atom',
    accentHex: '#00F0FF',
    accentBadgeClass: 'bg-[#00F0FF]/20 text-[#80F8FF] border-[#00F0FF]/50',
    activeCardClass:
      'border-[#00F0FF] bg-[#041a24]/90 shadow-[0_0_35px_rgba(0,240,255,0.45)] ring-2 ring-[#00F0FF]',
    iconBoxClass: 'bg-[#00F0FF]/25 text-[#80F8FF] border-[#00F0FF]/40',
    bgImage:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    glowGradient:
      'radial-gradient(circle at 50% 25%, rgba(0, 240, 255, 0.35), rgba(0, 100, 220, 0.16) 48%, rgba(3, 7, 18, 0) 78%)',
    protocolCode: 'NEXUS-05 // GRID STABILIZATION',
    summary:
      'Isolate failing power nodes, counter cyber intrusions, and restore Baxter Nexus communications across the city.',
    threatLevel: 'High',
    priority: 'Urgent',
    recommendedSquad: '2 Heroes',
    defaultThreatKey: 'high',
    defaultPriorityKey: 'urgent',
    defaultTeamSize: 2,
    defaultMinPower: 85,
    defaultDurationHours: 4,
    defaultLocation: 'Financial District, Lower Manhattan',
    requiredSkills: ['Scientific Analysis', 'Tactical Planning', 'Elasticity & Infiltration'],
  },
];

export const HERO_CAPABILITY_OPTIONS = [
  'Tactical Planning',
  'Scientific Analysis',
  'Elasticity & Infiltration',
  'Force Field Barrier',
  'Stealth Invisibility',
  'Hostage Protection',
  'Pyrokinesis',
  'Supersonic Flight',
  'Thermal Dissipation',
  'Superhuman Strength',
  'Structural Stabilization',
  'Heavy Demolition',
];

export const CUSTOM_MISSION_TEMPLATE = {
  id: 'other',
  isCustom: true,
  title: 'CUSTOM MISSION',
  subtitle: 'Define Your Own Operation',
  iconName: 'PlusCircle',
  accentHex: '#F59E0B',
  accentBadgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  activeCardClass:
    'border-amber-400 bg-[#1a1305]/90 shadow-[0_0_35px_rgba(245,158,11,0.45)] ring-2 ring-amber-400',
  iconBoxClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  glowGradient:
    'radial-gradient(circle at 50% 25%, rgba(245, 158, 11, 0.30), rgba(180, 90, 10, 0.12) 48%, rgba(3, 7, 18, 0) 78%)',
  protocolCode: 'NEXUS-CUSTOM // FREEFORM OPERATION',
  summary:
    'Configure a custom mission title, codename, target sector, threat parameters, and required hero capabilities.',
  threatLevel: 'Moderate',
  priority: 'Urgent',
  recommendedSquad: '2 Heroes',
  defaultThreatKey: 'moderate',
  defaultPriorityKey: 'urgent',
  defaultTeamSize: 2,
  defaultMinPower: 75,
  defaultDurationHours: 4,
  defaultLocation: 'Manhattan, New York City',
  requiredSkills: ['Tactical Planning', 'Force Field Barrier'],
};

export function getEmergencyById(id) {
  if (!id) return null;
  if (id === 'other' || id === 'custom') return CUSTOM_MISSION_TEMPLATE;
  return EMERGENCIES.find((e) => e.id === id) || null;
}

export function getThreatMeta(threatKey) {
  return THREAT_LEVEL_OPTIONS.find((t) => t.value === threatKey) || THREAT_LEVEL_OPTIONS[1];
}

export function getPriorityMeta(priorityKey) {
  return PRIORITY_OPTIONS.find((p) => p.value === priorityKey) || PRIORITY_OPTIONS[1];
}
