import ElementalAura from './ElementalAura';

/**
 * City skyline silhouette backdrop with dynamic elemental weather & pulsing Baxter Building beacon.
 */
export default function SkylineBackdrop({ activeEmergency }) {
  const glowStyle = activeEmergency
    ? activeEmergency.glowGradient
    : 'radial-gradient(circle at 50% 20%, rgba(22, 217, 245, 0.08), rgba(155, 92, 255, 0.05) 42%, rgba(3, 7, 18, 0) 74%)';

  const towerAccent = activeEmergency ? activeEmergency.accentHex : '#16D9F5';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 1. Ambient atmosphere shift */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-out"
        style={{ background: glowStyle }}
      />

      {/* 2. Global Elemental Particle Weather when emergency is active */}
      {activeEmergency && (
        <ElementalAura
          type={activeEmergency.id}
          isSelected={true}
          className="opacity-60 mix-blend-screen"
        />
      )}

      {/* 3. Futuristic City Skyline Silhouette */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 left-0 h-[280px] w-full sm:h-[340px] lg:h-[380px] opacity-80"
        fill="none"
      >
        <defs>
          <linearGradient id="skylineFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B1324" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#030712" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="baxterTower" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#131F38" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#080D1A" stopOpacity="0.98" />
          </linearGradient>
        </defs>

        {/* Distant city silhouette */}
        <path
          d="M0 420V290H75V240H140V310H205V210H280V275H350V185H430V265H505V220H575V295H645V250H795V295H865V215H945V260H1020V190H1100V280H1175V225H1255V295H1330V245H1440V420H0Z"
          fill="#060A14"
          fillOpacity="0.85"
        />

        {/* Mid-ground skyline buildings */}
        <rect x="40" y="255" width="76" height="165" rx="2" fill="url(#skylineFade)" />
        <rect x="145" y="220" width="90" height="200" rx="2" fill="url(#skylineFade)" />
        <rect x="270" y="265" width="84" height="155" rx="2" fill="url(#skylineFade)" />
        <rect x="385" y="195" width="98" height="225" rx="2" fill="url(#skylineFade)" />
        <rect x="515" y="245" width="92" height="175" rx="2" fill="url(#skylineFade)" />

        <rect x="835" y="245" width="92" height="175" rx="2" fill="url(#skylineFade)" />
        <rect x="955" y="195" width="100" height="225" rx="2" fill="url(#skylineFade)" />
        <rect x="1085" y="260" width="84" height="160" rx="2" fill="url(#skylineFade)" />
        <rect x="1195" y="220" width="94" height="200" rx="2" fill="url(#skylineFade)" />
        <rect x="1315" y="250" width="88" height="170" rx="2" fill="url(#skylineFade)" />

        {/* Central Baxter Building Tower */}
        <g>
          {/* Spire Line */}
          <line
            x1="720"
            y1="38"
            x2="720"
            y2="88"
            stroke={towerAccent}
            strokeWidth="2.5"
            className="transition-colors duration-500"
          />
          <circle
            cx="720"
            cy="36"
            r="4"
            fill={towerAccent}
            className="transition-colors duration-500"
          />

          {/* Pulse ring around the spire beacon */}
          <circle
            cx="720"
            cy="36"
            r="12"
            stroke={towerAccent}
            strokeWidth="1.2"
            opacity="0.4"
            className="animate-ping"
          />

          {/* Tower Crown */}
          <path d="M684 115L720 82L756 115V145H684V115Z" fill="url(#baxterTower)" />
          {/* Main Tower Body */}
          <rect
            x="662"
            y="145"
            width="116"
            height="275"
            rx="3"
            fill="url(#baxterTower)"
          />

          {/* Stylized '4' Fantastic Force Hologram Logo */}
          <circle
            cx="720"
            cy="195"
            r="28"
            stroke={towerAccent}
            strokeWidth="2"
            fill="#060A14"
            fillOpacity="0.85"
            className="transition-colors duration-500"
          />
          <text
            x="720"
            y="204"
            textAnchor="middle"
            fill={towerAccent}
            fontSize="26"
            fontWeight="bold"
            fontFamily="monospace"
            className="transition-colors duration-500"
          >
            4
          </text>
        </g>
      </svg>
    </div>
  );
}
