import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi2';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';
import { FESTIVE_CAMPAIGN } from '../../config/festiveCampaign.js';

/**
 * Full-bleed promotional hero slider.
 *
 * Admin-managed banners are shown edge-to-edge at their native aspect ratio
 * (desktop 2078×757, mobile portrait 912×1168 when provided), matching the
 * storefront banner rhythm used by leading gifting brands. The campaign copy
 * and CTA are part of each banner artwork, so no duplicate text is overlaid.
 *
 * Banners still drive navigation via `destinationUrl` (defaults to /products)
 * and remain fully admin-configurable — activating, deactivating or reordering
 * banners in the dashboard updates this slider instantly.
 */
const AUTO_ADVANCE_MS = 6000;
const isExternalHref = (value) => /^https?:\/\//i.test(value || '');

const HeroSkeleton = () => (
  <section aria-label="Featured banner loading">
    <div className="aspect-[912/1168] w-full animate-pulse bg-[#f3ece1] md:aspect-[2078/757]" />
  </section>
);

const HeroSlider = ({ isLoading, banners = [] }) => {
  const { motionEnabled } = useWinterAmbience();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);

  const { slides, isFallback } = useMemo(() => {
    const adminSlides = (banners || [])
      .filter((banner) => banner && !banner.isDeleted && banner.isActive !== false && (banner.image?.url || (typeof banner.image === 'string' && banner.image)))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((banner, index) => {
        const desktopUrl =
          typeof banner.image === 'string' ? banner.image : banner.image?.url || '';
        const mobileUrl =
          typeof banner.mobileImage === 'string'
            ? banner.mobileImage
            : banner.mobileImage?.url || '';
        return {
          id: `admin-${banner._id || index}`,
          image: desktopUrl,
          mobileImage: mobileUrl,
          alt: banner.title || 'Personalised gifts from The Gift Shelf',
          href: banner.destinationUrl || '/products',
          title: banner.title || '',
          subtitle: banner.subtitle || banner.description || '',
        };
      });

    if (adminSlides.length > 0) {
      return { slides: adminSlides, isFallback: false };
    }

    const fallbackSlides = FESTIVE_CAMPAIGN.slides
      .filter((slide) => slide.image)
      .map((slide, index) => ({
        id: slide.id || `campaign-${index}`,
        image: slide.image,
        mobileImage: '',
        alt: slide.imageAlt || slide.title || 'Personalised gifts from The Gift Shelf',
        href: slide.primaryCta?.to || '/products',
        title: slide.title || '',
        subtitle: slide.subtitle || '',
        ctaLabel: slide.primaryCta?.label || 'Shop now',
      }));

    return { slides: fallbackSlides, isFallback: true };
  }, [banners]);

  const count = slides.length;
  const currentIndex = count > 0 ? activeIndex % count : 0;
  const activeSlide = slides[currentIndex] || slides[0];

  useEffect(() => {
    if (count <= 1 || !motionEnabled || isHovered || isFocusWithin) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [count, motionEnabled, isHovered, isFocusWithin]);

  if (isLoading) return <HeroSkeleton />;
  if (count === 0) return null;

  const goTo = (index) => setActiveIndex(((index % count) + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocusWithin(false);
      }}
      className="relative w-full overflow-hidden bg-[#f6efe5]"
    >
      {/* Full-bleed active banner — desktop artwork is shown edge-to-edge at
          its 2078×757 ratio. On mobile, dedicated portrait artwork is used when
          the admin supplied it; otherwise the desktop artwork is cropped to a
          4:3 frame centred on the headline + product. */}
      <div className="relative w-full">
        <div
          key={activeSlide.id}
          className={`hero-banner-fade block w-full overflow-hidden ${
            activeSlide.mobileImage
              ? 'aspect-[912/1168] md:aspect-[2078/757]'
              : 'aspect-[4/3] md:aspect-[2078/757]'
          }`}
        >
          <picture>
            {activeSlide.mobileImage && (
              <source media="(max-width: 767px)" srcSet={activeSlide.mobileImage} />
            )}
            <img
              src={activeSlide.image}
              alt={activeSlide.alt}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className={`block h-full w-full object-cover ${
                activeSlide.mobileImage ? 'object-center' : 'object-[38%_center] md:object-center'
              }`}
            />
          </picture>
        </div>

        {/* Accessible primary link covering the active slide (keyboard users
            can activate the banner; pointer users click anywhere on it). */}
        {isFallback ? (
          <div className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-[#1f1511]/[0.65] via-transparent to-transparent md:items-center">
            <div className="container-tgs pb-8 md:pb-0">
              <div className="pointer-events-auto max-w-lg rounded-2xl border border-white/[0.15] bg-[#fffaf4]/[0.92] p-6 shadow-[0_25px_60px_-30px_rgba(31,21,17,0.7)] backdrop-blur-sm sm:p-8">
                <h2 className="font-display text-2xl font-semibold leading-tight text-[#2a1d17] sm:text-4xl">
                  {activeSlide.title}
                </h2>
                {activeSlide.subtitle && (
                  <p className="mt-3 text-sm leading-relaxed text-[#402820]/[0.7]">{activeSlide.subtitle}</p>
                )}
                <Link
                  to={activeSlide.href || '/products'}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#8e1b32] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#fffaf4] transition-colors hover:bg-[#6f1427]"
                >
                  {activeSlide.ctaLabel || 'Shop now'}
                </Link>
              </div>
            </div>
          </div>
        ) : isExternalHref(activeSlide.href) ? (
          <a
            href={activeSlide.href}
            target="_blank"
            rel="noreferrer"
            className="absolute inset-0 z-[3] block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8e1b32]"
            aria-label={activeSlide.alt}
          >
            <span className="sr-only">Explore {activeSlide.title || 'our collection'}</span>
          </a>
        ) : (
          <Link
            to={activeSlide.href || '/products'}
            className="absolute inset-0 z-[3] block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8e1b32]"
            aria-label={activeSlide.alt}
          >
            <span className="sr-only">Explore {activeSlide.title || 'our collection'}</span>
          </Link>
        )}
      </div>

      {/* Slide controls — quiet, accessible and touch-friendly */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(currentIndex - 1)}
            aria-label="Previous banner"
            className="absolute left-2.5 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#fffaf4]/[0.85] text-[#2a1d17] shadow-[0_8px_22px_-12px_rgba(31,21,17,0.7)] backdrop-blur-sm transition-all duration-200 hover:bg-[#fffaf4] sm:left-5 sm:h-11 sm:w-11"
          >
            <HiOutlineChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => goTo(currentIndex + 1)}
            aria-label="Next banner"
            className="absolute right-2.5 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#fffaf4]/[0.85] text-[#2a1d17] shadow-[0_8px_22px_-12px_rgba(31,21,17,0.7)] backdrop-blur-sm transition-all duration-200 hover:bg-[#fffaf4] sm:right-5 sm:h-11 sm:w-11"
          >
            <HiOutlineChevronRight size={18} />
          </button>

          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center sm:bottom-4">
            <div className="flex items-center gap-1.5 rounded-full bg-[#2a1d17]/[0.35] px-2.5 py-1.5 backdrop-blur-sm">
              {slides.map((slide, index) => {
                const isCurrent = index === currentIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className="flex h-4 w-4 items-center justify-center"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        isCurrent ? 'h-1.5 w-5 bg-[#fffaf4]' : 'h-1.5 w-1.5 bg-[#fffaf4]/[0.6] hover:bg-[#fffaf4]/[0.9]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      <span className="sr-only" aria-live="polite">
        {activeSlide ? `Showing banner ${currentIndex + 1} of ${count}: ${activeSlide.alt}` : ''}
      </span>
    </section>
  );
};

export default HeroSlider;
