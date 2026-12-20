import { useEffect, useMemo } from 'react';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';

const CONFETTI_COLORS = ['#e8bd67', '#b91c3d', '#166534', '#f9edcf', '#d83a57', '#fffaf0'];

/**
 * Celebratory snowfall + festive crimson/pine/gold confetti burst on order success,
 * paired with a gentle optional sleigh-bell chime (when sound is enabled).
 */
const OrderSuccessCelebration = () => {
  const { motionEnabled, playCelebrationChime } = useWinterAmbience();

  useEffect(() => {
    playCelebrationChime(false);
  }, [playCelebrationChime]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, index) => {
        const isSnow = index % 3 === 0;
        return {
          id: `confetti-${index}`,
          left: `${((index * 23.7) % 96) + 2}%`,
          color: isSnow ? '#ffffff' : CONFETTI_COLORS[index % CONFETTI_COLORS.length],
          width: isSnow ? 7 : index % 2 === 0 ? 10 : 8,
          height: isSnow ? 7 : index % 2 === 0 ? 6 : 12,
          borderRadius: isSnow ? '9999px' : '2px',
          delay: `${((index % 12) * 0.14).toFixed(2)}s`,
          duration: `${(2.8 + (index % 5) * 0.45).toFixed(2)}s`,
          driftX: `${(index % 2 === 0 ? 1 : -1) * (25 + (index % 6) * 18)}px`,
          rotation: `${(index % 2 === 0 ? 1 : -1) * (420 + (index % 4) * 120)}deg`,
        };
      }),
    []
  );

  if (!motionEnabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="animate-confetti-festive absolute -top-6"
          style={{
            left: piece.left,
            width: `${piece.width}px`,
            height: `${piece.height}px`,
            borderRadius: piece.borderRadius,
            backgroundColor: piece.color,
            '--confetti-delay': piece.delay,
            '--confetti-duration': piece.duration,
            '--confetti-x': piece.driftX,
            '--confetti-rot': piece.rotation,
          }}
        />
      ))}
    </div>
  );
};

export default OrderSuccessCelebration;
