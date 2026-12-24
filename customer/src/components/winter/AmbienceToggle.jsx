import { HiOutlinePause, HiOutlinePlay, HiOutlineSpeakerWave, HiOutlineSpeakerXMark } from 'react-icons/hi2';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';

/**
 * Compact top-right toggle for winter ambient motion & optional jingle sound.
 * Sound is strictly muted by default to respect shoppers.
 */
const AmbienceToggle = ({ inline = false }) => {
  const { motionEnabled, prefersReducedMotion, soundEnabled, toggleMotion, toggleSound } = useWinterAmbience();

  const wrapperClass = inline
    ? 'inline-flex items-center gap-1 rounded-full border border-[#b78a3c]/[0.3] bg-[#fffaf4]/[0.9] p-0.5 shadow-sm backdrop-blur-md'
    : 'fixed right-3 top-20 z-[38] inline-flex items-center gap-1 rounded-full border border-[#b78a3c]/[0.35] bg-[#fffaf4]/[0.92] p-1 shadow-[0_8px_24px_-12px_rgba(64,40,32,0.35)] backdrop-blur-md sm:right-4 sm:top-24';

  return (
    <div className={wrapperClass} role="group" aria-label="Winter ambience controls">
      <button
        type="button"
        onClick={toggleMotion}
        disabled={prefersReducedMotion}
        aria-pressed={!motionEnabled}
        aria-label={
          prefersReducedMotion
            ? 'Ambient motion disabled by system preference'
            : motionEnabled
              ? 'Pause snowfall and winter motion'
              : 'Play snowfall and winter motion'
        }
        title={
          prefersReducedMotion
            ? 'Reduced motion is active in your OS settings'
            : motionEnabled
              ? 'Pause winter motion'
              : 'Resume winter motion'
        }
        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition-colors ${
          motionEnabled
            ? 'bg-[#166534]/[0.12] text-[#166534] hover:bg-[#166534]/[0.2]'
            : 'text-[#402820]/[0.55] hover:bg-[#402820]/[0.1]'
        } disabled:cursor-not-allowed disabled:opacity-40`}
      >
        {motionEnabled ? <HiOutlinePause size={14} /> : <HiOutlinePlay size={14} />}
      </button>
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundEnabled}
        aria-label={soundEnabled ? 'Mute festive jingle sounds' : 'Enable festive jingle sounds'}
        title={soundEnabled ? 'Mute festive chimes' : 'Enable gentle jingle chimes'}
        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition-colors ${
          soundEnabled
            ? 'bg-[#b91c3d]/[0.15] text-[#b91c3d] hover:bg-[#b91c3d]/[0.25]'
            : 'text-[#402820]/[0.55] hover:bg-[#402820]/[0.1]'
        }`}
      >
        {soundEnabled ? <HiOutlineSpeakerWave size={14} /> : <HiOutlineSpeakerXMark size={14} />}
      </button>
    </div>
  );
};

export default AmbienceToggle;
