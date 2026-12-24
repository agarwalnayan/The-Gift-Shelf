/**
 * Refined, editorial luxury winter & Christmas inline SVG motifs for The Gift Shelf.
 * Palette: warm ivory (#fffaf4), walnut/espresso (#402820), winter crimson (#8e1b32),
 * evergreen pine (#12372a / #166534), and subtle champagne gold (#e8bd67 / #b78a3c).
 */

export const LuxuryGiftShowcaseGraphic = ({ className = 'w-full h-auto' }) => (
  <svg
    viewBox="0 0 380 250"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="tgsChampagne" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fdf3dc" />
        <stop offset="50%" stopColor="#e8bd67" />
        <stop offset="100%" stopColor="#9f752b" />
      </linearGradient>
      <linearGradient id="tgsBoxPineTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#265942" />
        <stop offset="100%" stopColor="#12372a" />
      </linearGradient>
      <linearGradient id="tgsBoxPineLeft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#174534" />
        <stop offset="100%" stopColor="#0c261c" />
      </linearGradient>
      <linearGradient id="tgsBoxCrimsonLeft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9e2038" />
        <stop offset="100%" stopColor="#5e1221" />
      </linearGradient>
      <linearGradient id="tgsBoxCrimsonRight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7c162b" />
        <stop offset="100%" stopColor="#460d18" />
      </linearGradient>
      <linearGradient id="tgsBoxIvoryTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffdf9" />
        <stop offset="100%" stopColor="#ebe0d2" />
      </linearGradient>
      <radialGradient id="tgsAura" cx="50%" cy="46%" r="50%">
        <stop offset="0%" stopColor="#f3d59b" stopOpacity="0.28" />
        <stop offset="60%" stopColor="#f3d59b" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#f3d59b" stopOpacity="0" />
      </radialGradient>
      <filter id="tgsLift" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="18" stdDeviation="14" floodColor="#091812" floodOpacity="0.45" />
      </filter>
    </defs>

    {/* Subtle warm champagne halo */}
    <ellipse cx="190" cy="130" rx="165" ry="105" fill="url(#tgsAura)" />

    {/* Fine architectural concentric arch lines */}
    <circle cx="190" cy="128" r="108" stroke="url(#tgsChampagne)" strokeWidth="0.7" strokeOpacity="0.32" strokeDasharray="3 6" />
    <circle cx="190" cy="128" r="88" stroke="url(#tgsChampagne)" strokeWidth="0.6" strokeOpacity="0.22" />

    {/* Subtle North Stars */}
    <g fill="url(#tgsChampagne)" opacity="0.85">
      <path d="M190 12 L192.2 21.8 L202 24 L192.2 26.2 L190 36 L187.8 26.2 L178 24 L187.8 21.8 Z" />
      <path d="M84 62 L85.3 67.7 L91 69 L85.3 70.3 L84 76 L82.7 70.3 L77 69 L82.7 67.7 Z" opacity="0.7" />
      <path d="M298 76 L299.2 80.8 L304 82 L299.2 83.2 L298 88 L296.8 83.2 L292 82 L296.8 80.8 Z" opacity="0.65" />
      <circle cx="122" cy="48" r="1.4" opacity="0.6" />
      <circle cx="268" cy="54" r="1.6" opacity="0.6" />
    </g>

    {/* Fine botanical pine sprig accents behind boxes */}
    <g stroke="#e8bd67" strokeWidth="0.9" strokeLinecap="round" opacity="0.45">
      <path d="M62 178 Q88 150 112 136" />
      <path d="M78 164 L70 152 M86 156 L82 142 M95 148 L92 136 M82 162 L94 166 M92 153 L105 156" />
      <path d="M318 178 Q292 150 268 136" />
      <path d="M302 164 L310 152 M294 156 L298 142 M285 148 L288 136 M298 162 L286 166 M288 153 L275 156" />
    </g>

    {/* Ground shadow */}
    <ellipse cx="190" cy="206" rx="126" ry="16" fill="#071510" fillOpacity="0.42" />

    <g filter="url(#tgsLift)">
      {/* Back left: Evergreen keepsake box */}
      <g transform="translate(88, 92)">
        <polygon points="52,0 104,24 52,48 0,24" fill="url(#tgsBoxPineTop)" stroke="#e8bd67" strokeWidth="0.7" strokeOpacity="0.45" />
        <polygon points="0,24 52,48 52,110 0,86" fill="url(#tgsBoxPineLeft)" />
        <polygon points="52,48 104,24 104,86 52,110" fill="#0d2a20" />
        {/* Thin gold foil ribbon */}
        <polygon points="48,2 56,2 56,46 48,46" fill="url(#tgsChampagne)" fillOpacity="0.88" />
        <polygon points="22,34 30,38 30,100 22,96" fill="url(#tgsChampagne)" fillOpacity="0.82" />
        <polygon points="74,38 82,34 82,96 74,100" fill="url(#tgsChampagne)" fillOpacity="0.75" />
        <polygon points="22,10 78,36 70,40 14,14" fill="url(#tgsChampagne)" fillOpacity="0.88" />
      </g>

      {/* Center hero: Deep crimson heirloom box */}
      <g transform="translate(148, 106)">
        <polygon points="62,0 124,28 62,56 0,28" fill="#a8243f" stroke="#f9edcf" strokeWidth="0.8" strokeOpacity="0.5" />
        <polygon points="0,28 62,56 62,108 0,80" fill="url(#tgsBoxCrimsonLeft)" />
        <polygon points="62,56 124,28 124,80 62,108" fill="url(#tgsBoxCrimsonRight)" />
        {/* Lid lip line */}
        <polyline points="0,38 62,66 124,38" stroke="#460d18" strokeWidth="1.5" strokeOpacity="0.6" />
        {/* Crisp champagne foil ribbons */}
        <polygon points="28,13 92,42 84,46 20,17" fill="url(#tgsChampagne)" />
        <polygon points="94,14 34,43 42,47 102,18" fill="url(#tgsChampagne)" fillOpacity="0.92" />
        <polygon points="27,40 35,44 35,96 27,92" fill="url(#tgsChampagne)" />
        <polygon points="89,44 97,40 97,92 89,96" fill="url(#tgsChampagne)" fillOpacity="0.85" />
        {/* Sculptural bow */}
        <path d="M62 28 C44 10 30 16 40 28 C46 34 56 32 62 28 Z" fill="url(#tgsChampagne)" />
        <path d="M62 28 C80 10 94 16 84 28 C78 34 68 32 62 28 Z" fill="#d8a33f" />
        <circle cx="62" cy="28" r="4.5" fill="#fffaf0" stroke="#9f752b" strokeWidth="1" />
        {/* Minimal TGS crest plate */}
        <rect x="44" y="64" width="36" height="16" rx="3" fill="#402820" fillOpacity="0.72" stroke="url(#tgsChampagne)" strokeWidth="0.9" />
        <text x="62" y="75.5" textAnchor="middle" fill="#f9edcf" fontSize="8.5" fontWeight="600" fontFamily="Fraunces, serif" letterSpacing="2">TGS</text>
      </g>

      {/* Front left accent: Warm ivory & walnut keepsake box */}
      <g transform="translate(106, 152)">
        <polygon points="34,0 68,15 34,30 0,15" fill="url(#tgsBoxIvoryTop)" stroke="#b78a3c" strokeWidth="0.7" strokeOpacity="0.6" />
        <polygon points="0,15 34,30 34,58 0,43" fill="#e5d7c5" />
        <polygon points="34,30 68,15 68,43 34,58" fill="#cbb9a3" />
        <polygon points="15,7 51,23 47,25 11,9" fill="#8e1b32" />
        <polygon points="15,22 20,24 20,52 15,50" fill="#8e1b32" />
      </g>
    </g>
  </svg>
);

export const PineBotanicalMotif = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <path d="M12 50 Q32 30 52 14" stroke="#e8bd67" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M22 40 L14 28 M28 34 L22 20 M36 27 L32 14 M44 20 L42 10" stroke="#92ba9b" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M24 41 L37 44 M30 35 L43 38 M38 27 L50 30 M44 21 L54 22" stroke="#92ba9b" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="30" cy="36" r="2.6" fill="#b91c3d" />
    <circle cx="35" cy="38" r="2.2" fill="#d83a57" />
    <circle cx="32" cy="32" r="2" fill="#e8bd67" />
  </svg>
);

export const NorthStarMotif = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="northStarGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fdf3dc" />
        <stop offset="100%" stopColor="#b78a3c" />
      </linearGradient>
    </defs>
    <path
      d="M32 6 L35.5 26.5 L56 32 L35.5 37.5 L32 58 L28.5 37.5 L8 32 L28.5 26.5 Z"
      fill="url(#northStarGold)"
    />
    <path
      d="M19 19 L32 28 L45 19 L36 32 L45 45 L32 36 L19 45 L28 32 Z"
      stroke="#f9edcf"
      strokeWidth="0.9"
      strokeOpacity="0.65"
    />
    <circle cx="32" cy="32" r="3" fill="#fffaf4" />
  </svg>
);

export const JingleBellGraphic = ({ className = 'w-10 h-12' }) => (
  <svg viewBox="0 0 56 72" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="refinedBellGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff6dc" />
        <stop offset="48%" stopColor="#e3b65d" />
        <stop offset="100%" stopColor="#996e25" />
      </linearGradient>
    </defs>
    <line x1="28" y1="0" x2="28" y2="15" stroke="#d8a33f" strokeWidth="1.5" />
    <circle cx="28" cy="18" r="3.5" stroke="#d8a33f" strokeWidth="1.4" />
    <path
      d="M28 21 C18 21 15 32 13 46 L9.5 52 H46.5 L43 46 C41 32 38 21 28 21 Z"
      fill="url(#refinedBellGold)"
    />
    <path d="M21 28 C19 34 18 41 17 46" stroke="#fffaf4" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    <path d="M12 46 H44" stroke="#8e6a26" strokeWidth="0.8" opacity="0.5" />
    <circle cx="28" cy="56" r="3.8" fill="#b78a3c" />
    <path d="M28 20 C21 13 17 16 21 21 Z" fill="#8e1b32" />
    <path d="M28 20 C35 13 39 16 35 21 Z" fill="#b91c3d" />
  </svg>
);

export const OrnamentDropGraphic = ({ className = 'w-8 h-14' }) => (
  <svg viewBox="0 0 40 68" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <line x1="20" y1="0" x2="20" y2="18" stroke="#e8bd67" strokeWidth="1.1" />
    <rect x="16" y="18" width="8" height="4" rx="1" fill="#e8bd67" />
    <circle cx="20" cy="39" r="16" fill="#8e1b32" stroke="#e8bd67" strokeWidth="0.9" />
    <path d="M12 39 Q20 32 28 39 Q20 46 12 39 Z" stroke="#f3d59b" strokeWidth="0.9" strokeOpacity="0.6" fill="none" />
    <circle cx="20" cy="39" r="2.2" fill="#f3d59b" />
  </svg>
);

export const FrostEdgeAccent = ({ className = 'w-16 h-0.5', flip = false }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none rounded-full bg-gradient-to-r from-[#e8bd67]/[0.7] via-white/[0.9] to-transparent ${className}`}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
  />
);

// Compatibility aliases so existing imports stay clean without cartoon graphics
export const SantaSleighGraphic = LuxuryGiftShowcaseGraphic;
export const SnowmanGraphic = PineBotanicalMotif;
export const ReindeerGraphic = NorthStarMotif;
export const StockingGraphic = OrnamentDropGraphic;
export const SnowCapCorner = FrostEdgeAccent;
