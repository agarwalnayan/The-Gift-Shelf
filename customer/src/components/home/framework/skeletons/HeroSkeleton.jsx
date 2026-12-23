import { memo } from 'react';

/**
 * Hero Skeleton Loading
 * Loading state for hero slider/banner sections
 */
const HeroSkeleton = memo(() => {
  return (
    <div className="aspect-[912/1168] w-full animate-pulse bg-[#f3ece1] md:aspect-[2078/757]" />
  );
});

HeroSkeleton.displayName = 'HeroSkeleton';

export default HeroSkeleton;
