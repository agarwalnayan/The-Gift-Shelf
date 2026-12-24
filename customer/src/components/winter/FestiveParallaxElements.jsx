import { useEffect, useState } from 'react';
import { NorthStarMotif, OrnamentDropGraphic, PineBotanicalMotif } from './FestiveSVGs.jsx';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';

/**
 * Subtle, refined luxury winter divider & checkout header accent.
 * Uses fine-line botanical pine, gold North Star, and minimal brass ornaments.
 */
const FestiveParallaxElements = ({ variant = 'divider' }) => {
  const { motionEnabled } = useWinterAmbience();
  const [scrollOffset, setScrollOffset] = useState(0);

  useEffect(() => {
    if (!motionEnabled) {
      setScrollOffset(0);
      return undefined;
    }

    let rafId = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollOffset(Math.min(28, Math.max(-28, window.scrollY * 0.02)));
        rafId = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [motionEnabled]);

  if (variant === 'checkout') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden opacity-70">
        <div className="container-tgs flex justify-between px-6">
          <OrnamentDropGraphic className="h-11 w-6 -translate-y-1" />
          <OrnamentDropGraphic className="h-11 w-6 -translate-y-1" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden py-4 sm:py-5" aria-hidden="true">
      <div className="container-tgs flex items-center justify-center gap-4">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#b78a3c]/[0.35] to-[#402820]/[0.2]" />

        <div
          className="flex items-center gap-3 sm:gap-5"
          style={
            motionEnabled
              ? { transform: `translate3d(0, ${(scrollOffset * 0.3).toFixed(1)}px, 0)` }
              : undefined
          }
        >
          <PineBotanicalMotif className="hidden h-7 w-7 opacity-75 sm:block" />
          <NorthStarMotif className="h-5 w-5 opacity-85" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#402820]/[0.65]">
            Winter Edition
          </span>
          <NorthStarMotif className="h-5 w-5 opacity-85" />
          <PineBotanicalMotif className="hidden h-7 w-7 -scale-x-100 opacity-75 sm:block" />
        </div>

        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#b78a3c]/[0.35] to-[#402820]/[0.2]" />
      </div>
    </div>
  );
};

export default FestiveParallaxElements;
