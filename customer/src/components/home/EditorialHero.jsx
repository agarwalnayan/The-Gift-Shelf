import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiOutlineArrowRight,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi2';

const FALLBACK_SLIDE = {
  _id: 'tgs-fallback',
  title: 'More Than a Gift',
  subtitle: 'Made for moments that matter.',
  description:
    'Thoughtfully curated keepsakes, personalised with names, photos and words that make every occasion feel truly theirs.',
  destinationUrl: '/products',
  image: '',
};

const quickLinks = [
  { label: 'For Her', to: '/products?collection=her' },
  { label: 'For Him', to: '/products?collection=him' },
  { label: 'Birthdays', to: '/products?collection=birthday' },
  { label: 'Anniversaries', to: '/products?collection=anniversary' },
  { label: 'Under ₹999', to: '/products?maxPrice=999' },
  { label: 'New Arrivals', to: '/products?sort=newest' },
];

const getImageUrl = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.url || '';
};

const isExternal = (value) => /^https?:\/\//i.test(value || '');

const HeroLink = ({ href, className, children, ariaLabel }) => {
  const to = href || '/products';
  if (isExternal(to)) {
    return (
      <a href={to} target="_blank" rel="noreferrer" className={className} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
};

/**
 * EditorialHero — full-bleed campaign carousel.
 *
 * Desktop uses the art-directed campaign banner at its native 2078:757 ratio.
 * Mobile uses the portrait crop when the admin supplies one; if not, the
 * product side of the banner is paired with live brand copy so the slide is
 * always legible and never renders a broken image.
 */
const EditorialHero = ({ banners = [] }) => {
  const slides = useMemo(() => {
    const valid = (banners || []).filter((banner) => {
      if (!banner || banner.isDeleted || banner.isActive === false) return false;
      return Boolean(getImageUrl(banner.image));
    });
    return valid.length > 0 ? valid : [FALLBACK_SLIDE];
  }, [banners]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || isPaused) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  const goPrev = () => setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((current) => (current + 1) % slides.length);

  return (
    <section className="relative bg-[#fbf7f1]">
      <h1 className="sr-only">Thoughtful personalised gifts for every occasion — The Gift Shelf</h1>

      <div
        className="relative mx-auto w-full max-w-[1800px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        aria-roledescription="carousel"
        aria-label="Campaign highlights"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#12372a] sm:aspect-[3/4] md:aspect-[2078/757] lg:max-h-[620px]">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            const desktopUrl = getImageUrl(slide.image);
            const mobileUrl = getImageUrl(slide.mobileImage);
            const hasPortraitArt = Boolean(mobileUrl);
            const href = slide.destinationUrl || '/product' + 's';

            return (
              <div
                key={slide._id || index}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                }`}
              >
                {/* Desktop campaign artwork */}
                <HeroLink
                  href={href}
                  ariaLabel={slide.title ? `${slide.title} — shop the edit` : 'Shop the edit'}
                  className="hidden h-full w-full md:block"
                >
                  {desktopUrl ? (
                    <img
                      src={desktopUrl}
                      alt={slide.title || 'The Gift Shelf campaign'}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchpriority={index === 0 ? 'high' : undefined}
                      decoding="async"
                      className={`h-full w-full object-cover object-center ${isActive ? 'animate-hero-in' : ''}`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#12372a]">
                      <span className="font-display text-4xl italic text-[#f3d59b]">Gifts made to be remembered.</span>
                    </div>
                  )}
                </HeroLink>

                {/* Mobile artwork: portrait crop if supplied, otherwise an editorial crop */}
                {hasPortraitArt ? (
                  <HeroLink
                    href={href}
                    ariaLabel={slide.title ? `${slide.title} — shop the edit` : 'Shop the edit'}
                    className="block h-full w-full md:hidden"
                  >
                    <img
                      src={mobileUrl}
                      alt={slide.title || 'The Gift Shelf campaign'}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </HeroLink>
                ) : (
                  <HeroLink
                    href={href}
                    ariaLabel={slide.title ? `${slide.title} — shop the edit` : 'Shop the edit'}
                    className="relative block h-full w-full overflow-hidden md:hidden"
                  >
                    {desktopUrl ? (
                      <img
                        src={desktopUrl}
                        alt=""
                        aria-hidden="true"
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover object-[75%_center]"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-[#12372a]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a110d]/[0.9] via-[#1a110d]/[0.35] to-[#1a110d]/[0.05]" />
                    <div className="absolute inset-x-0 bottom-0 p-6 pb-14 text-[#fffaf4]">
                      <p className="tgs-kicker-light">The Gift Shelf Edit</p>
                      <p className="mt-3 max-w-[16rem] font-display text-[2.35rem] font-medium leading-[1.02] tracking-[-0.02em]">
                        {slide.title || FALLBACK_SLIDE.title}
                      </p>
                      {slide.subtitle && (
                        <p className="mt-2 font-display text-lg italic leading-snug text-[#f3d59b]">
                          {slide.subtitle}
                        </p>
                      )}
                      {slide.description && (
                        <p className="mt-3 line-clamp-2 max-w-[17rem] text-[11.5px] leading-relaxed text-[#fffaf4]/[0.75]">
                          {slide.description}
                        </p>
                      )}
                      <span className="mt-5 inline-flex items-center gap-2 border-b border-[#f3d59b]/[0.6] pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f3d59b]">
                        Explore the collection
                        <HiOutlineArrowRight size={13} />
                      </span>
                    </div>
                  </HeroLink>
                )}
              </div>
            );
          })}

          {/* Carousel controls */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#fffaf4]/[0.35] bg-[#1a110d]/[0.35] text-[#fffaf4] backdrop-blur-sm transition-colors hover:bg-[#fffaf4] hover:text-[#2a1d17] md:flex lg:left-5 lg:h-11 lg:w-11"
              >
                <HiOutlineChevronLeft size={19} />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#fffaf4]/[0.35] bg-[#1a110d]/[0.35] text-[#fffaf4] backdrop-blur-sm transition-colors hover:bg-[#fffaf4] hover:text-[#2a1d17] md:flex lg:right-5 lg:h-11 lg:w-11"
              >
                <HiOutlineChevronRight size={19} />
              </button>

              <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 md:bottom-5 md:left-auto md:right-6 md:translate-x-0">
                {slides.map((slide, index) => (
                  <button
                    key={slide._id || index}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Go to slide ${index + 1} of ${slides.length}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                    className={`h-[3px] transition-all duration-300 ${
                      index === activeIndex
                        ? 'w-8 bg-[#f3d59b]'
                        : 'w-4 bg-[#fffaf4]/[0.45] hover:bg-[#fffaf4]/[0.8]'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Shop-by-moment rail */}
      <div className="border-y border-[#402820]/[0.1] bg-[#fffdf8]">
        <div className="container-tgs flex items-center gap-5 overflow-x-auto py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e1b32]">
            Shop by moment
          </span>
          <span aria-hidden="true" className="h-3 w-px shrink-0 bg-[#402820]/[0.15]" />
          {quickLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="shrink-0 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.17em] text-[#402820]/[0.65] transition-colors hover:text-[#742029]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EditorialHero;
