import { useMemo } from 'react';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';

/**
 * Lightweight, GPU-accelerated multi-layered snowfall overlay.
 * Always pointer-events: none so it never intercepts clicks or checkout input.
 * Respects both user pause toggle and OS prefers-reduced-motion.
 */
const SnowfallOverlay = ({ density = 'normal', className = '' }) => {
  const { motionEnabled } = useWinterAmbience();

  const flakes = useMemo(() => {
    const counts = {
      light: 12,
      normal: 22,
      festive: 32,
    };
    const total = counts[density] || counts.normal;

    return Array.from({ length: total }, (_, index) => {
      const layer = index % 3; // 0: distant/small, 1: mid, 2: near/soft
      const size = layer === 0 ? 3 : layer === 1 ? 5 : 7;
      const duration = layer === 0 ? 15 + (index % 5) * 2 : layer === 1 ? 11 + (index % 4) * 2 : 8.5 + (index % 3) * 1.6;
      const opacity = layer === 0 ? 0.28 : layer === 1 ? 0.42 : 0.56;
      const drift = (index % 2 === 0 ? 1 : -1) * (18 + (index % 5) * 10);

      return {
        id: `flake-${index}`,
        left: `${((index * 17.3) % 98) + 1}%`,
        delay: `${(index * -0.95).toFixed(2)}s`,
        duration: `${duration.toFixed(1)}s`,
        size: `${size}px`,
        opacity,
        drift: `${drift}px`,
        hideOnMobile: layer === 0 && index % 2 === 0,
      };
    });
  }, [density]);

  if (!motionEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[5] overflow-hidden ${className}`}
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className={`tgs-snowflake ${flake.hideOnMobile ? 'hidden sm:block' : 'block'}`}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            '--snow-delay': flake.delay,
            '--snow-duration': flake.duration,
            '--snow-drift': flake.drift,
          }}
        />
      ))}
    </div>
  );
};

export default SnowfallOverlay;
