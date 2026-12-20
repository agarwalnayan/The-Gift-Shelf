import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';

/**
 * Sleek champagne-gold silhouette of Santa's sleigh pulled by two leaping reindeer,
 * loaded with wrapped gift boxes subtly tagged "TGS", gliding across the upper sky arc.
 * Strictly pointer-events: none and placed behind all hero text, CTAs, and photos.
 */
const SleighSkyLayer = () => {
  const { motionEnabled } = useWinterAmbience();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-3 z-[1] overflow-hidden sm:top-5"
      style={{ height: '140px' }}
    >
      <div
        className={`relative w-[300px] sm:w-[390px] ${
          motionEnabled ? 'animate-sleigh-sky-arc' : 'left-[52%] top-2 -translate-x-1/2 opacity-40'
        }`}
      >
        <svg
          viewBox="0 0 460 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full drop-shadow-[0_4px_14px_rgba(232,189,103,0.28)]"
        >
          <defs>
            <linearGradient id="sleighGoldLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e8bd67" stopOpacity="0" />
              <stop offset="28%" stopColor="#f3d59b" stopOpacity="0.45" />
              <stop offset="72%" stopColor="#fdf3dc" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#e8bd67" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="sleighBodyGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fdf3dc" />
              <stop offset="52%" stopColor="#e8bd67" />
              <stop offset="100%" stopColor="#b78a3c" />
            </linearGradient>
            <linearGradient id="trailDust" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f9edcf" stopOpacity="0" />
              <stop offset="65%" stopColor="#f3d59b" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#fffaf0" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          {/* Soft trailing stardust ribbon behind runners */}
          <path
            d="M4 86 Q56 92 108 79 Q126 75 138 77"
            stroke="url(#trailDust)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
          <path
            d="M18 76 Q66 80 116 68"
            stroke="url(#trailDust)"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Trailing sparkle stars */}
          <g fill="#fdf3dc" className={motionEnabled ? 'animate-stardust-twinkle' : ''}>
            <path d="M46 72 L47.2 76.2 L51.4 77.4 L47.2 78.6 L46 82.8 L44.8 78.6 L40.6 77.4 L44.8 76.2 Z" opacity="0.7" />
            <path d="M84 62 L85.5 66.5 L90 68 L85.5 69.5 L84 74 L82.5 69.5 L78 68 L82.5 66.5 Z" opacity="0.9" />
            <path d="M112 82 L113 85 L116 86 L113 87 L112 90 L111 87 L108 86 L111 85 Z" opacity="0.8" />
          </g>
          <g fill="#e8bd67">
            <circle cx="28" cy="84" r="1.4" opacity="0.45" />
            <circle cx="64" cy="86" r="1.7" opacity="0.65" />
            <circle cx="96" cy="77" r="1.3" opacity="0.75" />
            <circle cx="122" cy="64" r="1.5" opacity="0.7" />
          </g>

          {/* Wrapped gift boxes stacked in rear of sleigh, subtly tagged TGS */}
          <g transform="translate(132, 34) rotate(-8)">
            <rect x="0" y="0" width="24" height="22" rx="2.5" fill="url(#sleighBodyGold)" />
            <line x1="12" y1="0" x2="12" y2="22" stroke="#133328" strokeWidth="1.6" strokeOpacity="0.65" />
            <line x1="0" y1="10" x2="24" y2="10" stroke="#133328" strokeWidth="1.6" strokeOpacity="0.65" />
            <text x="12" y="18.5" textAnchor="middle" fill="#133328" fontSize="5.2" fontWeight="700" fontFamily="Inter, sans-serif" letterSpacing="0.5">
              TGS
            </text>
          </g>
          <g transform="translate(152, 26) rotate(5)">
            <rect x="0" y="0" width="22" height="20" rx="2.5" fill="#fdf3dc" fillOpacity="0.92" />
            <line x1="11" y1="0" x2="11" y2="20" stroke="#8e1b32" strokeWidth="1.5" strokeOpacity="0.8" />
            <line x1="0" y1="9" x2="22" y2="9" stroke="#8e1b32" strokeWidth="1.5" strokeOpacity="0.8" />
            <text x="11" y="17" textAnchor="middle" fill="#402820" fontSize="4.8" fontWeight="700" fontFamily="Inter, sans-serif" letterSpacing="0.4">
              TGS
            </text>
          </g>
          <g transform="translate(169, 40) rotate(-3)">
            <rect x="0" y="0" width="16" height="15" rx="2" fill="url(#sleighBodyGold)" fillOpacity="0.88" />
            <line x1="8" y1="0" x2="8" y2="15" stroke="#133328" strokeWidth="1.2" strokeOpacity="0.55" />
          </g>

          {/* Stylized Santa silhouette seated at reins */}
          <g fill="url(#sleighBodyGold)">
            {/* Torso */}
            <path d="M192 56 C192 40 202 33 213 33 C222 33 227 42 225 56 Z" />
            {/* Head */}
            <circle cx="212" cy="25" r="7.5" />
            {/* Swept Santa hat silhouette */}
            <path d="M204 22 C205 12 197 9 189 12 C195 16 196 19 204 22 Z" />
            <circle cx="188" cy="13" r="2.2" />
            {/* Reaching arm holding reins */}
            <path d="M220 40 Q232 39 240 43" stroke="#fdf3dc" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          </g>

          {/* Sleek Sleigh silhouette */}
          <path
            d="M122 50 C125 46 131 46 134 51 L139 60 C150 64 196 64 214 59 L238 52 C246 50 250 54 248 61 C245 70 232 76 210 76 L146 76 C130 76 121 66 122 50 Z"
            fill="url(#sleighBodyGold)"
          />
          {/* Subtle carved runner scroll */}
          <path
            d="M124 83 L232 83 C248 83 256 76 254 68 C252 63 247 64 247 69"
            stroke="#fdf3dc"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <line x1="148" y1="75" x2="145" y2="83" stroke="#e8bd67" strokeWidth="2.2" />
          <line x1="216" y1="75" x2="219" y2="83" stroke="#e8bd67" strokeWidth="2.2" />

          {/* Sweeping reins to reindeer team */}
          <path
            d="M240 43 Q272 52 308 42 Q344 48 394 36"
            stroke="url(#sleighGoldLine)"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Reindeer #1 (Rear) */}
          <g transform="translate(278, 22)" fill="url(#sleighBodyGold)">
            {/* Body */}
            <path d="M16 32 C24 24 44 24 54 29 C60 32 62 36 56 39 C46 43 24 42 16 36 Z" />
            {/* Neck & head */}
            <path d="M48 29 L56 17 L66 18 L64 22 L56 26 L54 32 Z" />
            {/* Leaping legs */}
            <path d="M22 38 L8 49 M28 40 L18 54 M50 37 L64 46 M46 39 L56 50" stroke="url(#sleighBodyGold)" strokeWidth="2.8" strokeLinecap="round" />
            {/* Antlers */}
            <path d="M58 17 L56 7 M56 12 L50 10 M60 16 L66 7 M63 11 L69 10" stroke="#fdf3dc" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            {/* Tail */}
            <path d="M16 32 L11 29" stroke="#fdf3dc" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* Reindeer #2 (Lead) */}
          <g transform="translate(364, 14)" fill="url(#sleighBodyGold)">
            {/* Body */}
            <path d="M16 32 C24 24 44 24 54 29 C60 32 62 36 56 39 C46 43 24 42 16 36 Z" />
            {/* Neck & head */}
            <path d="M48 29 L56 17 L66 18 L64 22 L56 26 L54 32 Z" />
            {/* Leaping legs */}
            <path d="M22 38 L8 49 M28 40 L18 54 M50 37 L66 44 M46 39 L58 49" stroke="url(#sleighBodyGold)" strokeWidth="2.8" strokeLinecap="round" />
            {/* Antlers */}
            <path d="M58 17 L56 6 M56 11 L50 9 M60 16 L66 6 M63 10 L70 9" stroke="#fdf3dc" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            {/* Tail */}
            <path d="M16 32 L11 29" stroke="#fdf3dc" strokeWidth="2.2" strokeLinecap="round" />
            {/* Subtle warm crimson nose glow on lead reindeer */}
            <circle cx="67" cy="20" r="2.2" fill="#e87a84" />
          </g>
        </svg>
      </div>
    </div>
  );
};

export default SleighSkyLayer;
