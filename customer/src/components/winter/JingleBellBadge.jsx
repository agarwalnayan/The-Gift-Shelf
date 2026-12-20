import { useState } from 'react';
import { JingleBellGraphic } from './FestiveSVGs.jsx';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';

const JingleBellBadge = ({
  size = 'md',
  className = '',
  label = 'Ring jingle bell',
}) => {
  const { motionEnabled, soundEnabled, playJingle } = useWinterAmbience();
  const [isRinging, setIsRinging] = useState(false);

  const sizeClass = {
    sm: 'w-8 h-10',
    md: 'w-11 h-14',
    lg: 'w-14 h-16',
  }[size] || 'w-11 h-14';

  const triggerRing = (event) => {
    event?.stopPropagation?.();
    setIsRinging(false);
    // Retrigger CSS swing cleanly
    requestAnimationFrame(() => setIsRinging(true));
    playJingle(false);
  };

  return (
    <button
      type="button"
      onMouseEnter={triggerRing}
      onClick={triggerRing}
      onAnimationEnd={() => setIsRinging(false)}
      aria-label={soundEnabled ? `${label} (chime enabled)` : `${label} (enable sound in top-right toggle to hear chime)`}
      title={soundEnabled ? 'Hover or tap to chime!' : 'Enable festive sound in top-right to chime'}
      className={`origin-top cursor-pointer select-none border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-300 ${
        motionEnabled ? 'transition-transform duration-300' : ''
      } ${isRinging && motionEnabled ? 'animate-bell-swing' : ''} ${className}`}
    >
      <JingleBellGraphic className={`${sizeClass} drop-shadow-[0_8px_12px_rgba(35,32,25,0.28)]`} />
    </button>
  );
};

export default JingleBellBadge;
