import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiChevronLeft, HiChevronRight, HiOutlineGift, HiOutlineHeart, HiOutlineSparkles } from 'react-icons/hi2';

const HeroSlider = ({ banners, isLoading }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoplayPaused, setIsAutoplayPaused] = useState(() =>
    Boolean(
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [banners]);

  useEffect(() => {
    if (!banners?.length || banners.length <= 1 || isAutoplayPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((previous) => (previous + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners, isAutoplayPaused]);

  if (isLoading) {
    return (
      <section className="relative h-[520px] overflow-hidden bg-gradient-to-br from-[#12372a] via-[#166534] to-[#8e1b32] sm:h-[620px]">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/5 via-white/10 to-white/5" />
      </section>
    );
  }

  if (!banners || banners.length === 0) {
    return (
      <section className="relative overflow-hidden bg-gradient-to-br from-[#12372a] via-[#166534] to-[#8e1b32] text-white">
        <div className="absolute inset-0 winter-linen opacity-20" />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#f3d59b]/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-[#ec4899]/15 blur-3xl" />
        <div className="container-tgs relative flex min-h-[520px] items-center py-14 sm:min-h-[620px]">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em]">
              <HiOutlineSparkles size={15} />
              The winter gift edit
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
              Give a little winter magic.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              Thoughtful gifts, beautiful personal touches, and warm surprises for every person you cherish.
            </p>
            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f3d59b] px-6 py-3.5 text-sm font-bold text-[#402820] shadow-[0_16px_40px_-18px_rgba(0,0,0,.8)] transition-all hover:-translate-y-1 hover:bg-white"
            >
              Explore winter gifts
              <HiOutlineGift size={18} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const goTo = (index) => setActiveIndex((index + banners.length) % banners.length);
  const activeBanner = banners[activeIndex];
  const activeDestination = activeBanner.destinationUrl || '/products';
  const isExternal = /^https?:\/\//.test(activeDestination);
  const CtaComponent = isExternal ? 'a' : Link;
  const ctaProps = isExternal
    ? { href: activeDestination, target: '_blank', rel: 'noreferrer' }
    : { to: activeDestination };

  return (
    <section
      className="relative h-[520px] overflow-hidden bg-[#12372a] text-white sm:h-[620px]"
      aria-roledescription="carousel"
      aria-label="Featured winter gifts"
    >
      {banners.map((banner, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={banner._id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-all duration-1000 motion-reduce:transition-none ${
              isActive ? 'scale-100 opacity-100' : 'pointer-events-none scale-105 opacity-0'
            }`}
          >
            <picture>
              {banner.mobileImage?.url && <source media="(max-width: 767px)" srcSet={banner.mobileImage.url} />}
              {banner.image?.url && (
                <img
                  src={banner.image.url}
                  alt={banner.title || 'Winter gifting collection'}
                  className="h-full w-full object-cover"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              )}
            </picture>
            <div className="absolute inset-0 bg-gradient-to-r from-[#12372a]/90 via-[#12372a]/55 to-[#8e1b32]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#26130e]/55 via-transparent to-[#12372a]/10" />
          </div>
        );
      })}

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#f3d59b]/15 blur-3xl" />
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className="hero-snow"
            style={{
              '--x': `${(index * 8.5) + 2}%`,
              '--delay': `${index * -0.85}s`,
              '--duration': `${8 + (index % 4) * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="container-tgs relative flex h-full items-center py-12">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur">
            <HiOutlineSparkles size={15} className="text-[#f3d59b]" />
            The winter gift edit
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
            {activeBanner.title || 'Give a little winter magic.'}
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            {activeBanner.subtitle || 'Thoughtful gifts, beautiful personal touches, and warm surprises for every person you cherish.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaComponent
              {...ctaProps}
              className="inline-flex items-center gap-2 rounded-full bg-[#f3d59b] px-6 py-3.5 text-sm font-bold text-[#402820] shadow-[0_16px_40px_-18px_rgba(0,0,0,.8)] transition-all hover:-translate-y-1 hover:bg-white"
            >
              Shop this collection
              <HiOutlineGift size={18} />
            </CtaComponent>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-all hover:-translate-y-1 hover:bg-white/20"
            >
              <HiOutlineHeart size={18} />
              Find a thoughtful gift
            </Link>
          </div>
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous winter collection"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#12372a]/40 text-white backdrop-blur transition-all hover:-translate-y-1/2 hover:bg-white hover:text-[#402820] sm:left-5"
          >
            <HiChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Next winter collection"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#12372a]/40 text-white backdrop-blur transition-all hover:-translate-y-1/2 hover:bg-white hover:text-[#402820] sm:right-5"
          >
            <HiChevronRight size={20} />
          </button>

          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2">
            {banners.map((banner, index) => (
              <button
                key={banner._id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Go to winter collection ${index + 1}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                className={`h-1.5 rounded-full transition-all ${
                  index === activeIndex ? 'w-8 bg-[#f3d59b]' : 'w-2 bg-white/45 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsAutoplayPaused((paused) => !paused)}
            aria-pressed={isAutoplayPaused}
            aria-label={isAutoplayPaused ? 'Resume winter hero rotation' : 'Pause winter hero rotation'}
            className="absolute bottom-4 right-4 rounded-full border border-white/20 bg-[#12372a]/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-white/15"
          >
            {isAutoplayPaused ? 'Play' : 'Pause'}
          </button>
        </>
      )}
    </section>
  );
};

export default HeroSlider;
