import { useState } from 'react';
import { HiOutlineHeart, HiOutlinePause, HiOutlinePlay } from 'react-icons/hi2';

const SeasonalAmbience = () => {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <>
      <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[35] overflow-hidden ${isPaused ? 'seasonal-paused' : ''}`}>
        <div className="seasonal-snow">
          {Array.from({ length: 18 }, (_, index) => (
            <span
              key={`snow-${index}`}
              style={{
                '--x': `${(index * 5.7) + 1}%`,
                '--delay': `${index * -0.9}s`,
                '--duration': `${9 + ((index % 5) * 2)}s`,
                '--size': `${3 + ((index % 4) * 2)}px`,
              }}
            />
          ))}
        </div>
        <div className="seasonal-hearts">
          {Array.from({ length: 10 }, (_, index) => (
            <HiOutlineHeart
              key={`heart-${index}`}
              style={{
                '--x': `${(index * 10.5) + 2}%`,
                '--delay': `${index * -1.5}s`,
                '--duration': `${12 + ((index % 4) * 2)}s`,
                '--size': `${10 + ((index % 3) * 4)}px`,
              }}
            />
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setIsPaused((paused) => !paused)}
        aria-label={isPaused ? 'Resume winter ambience' : 'Pause winter ambience'}
        aria-pressed={isPaused}
        className="fixed bottom-20 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-[#402820]/75 text-white shadow-lg backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-[#8e1b32] md:bottom-5 md:right-5"
      >
        {isPaused ? <HiOutlinePlay size={16} /> : <HiOutlinePause size={16} />}
      </button>
    </>
  );
};

export default SeasonalAmbience;
