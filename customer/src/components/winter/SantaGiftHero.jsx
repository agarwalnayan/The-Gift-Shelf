import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineCube, HiOutlineSparkles } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';
import { FESTIVE_CAMPAIGN } from '../../config/festiveCampaign.js';
import Countdown from '../common/Countdown.jsx';
import SleighSkyLayer from './SleighSkyLayer.jsx';

/**
 * Conversion-focused, luxury winter hero slide showcase.
 * Keeps the champagne-gold Santa sleigh arc + gentle snowfall strictly in the
 * background layer while swapping narrative copy, quick pills, and framed photography.
 */
const SantaGiftHero = ({
  slideKey = 'default',
  themeGradient = 'from-[#0b2019] via-[#123328] to-[#2b1518]',
  badge = FESTIVE_CAMPAIGN.hero.badge,
  title = FESTIVE_CAMPAIGN.hero.title,
  subtitle = FESTIVE_CAMPAIGN.hero.subtitle,
  primaryCtaLabel = FESTIVE_CAMPAIGN.hero.primaryCtaLabel,
  primaryCtaTo = '/products',
  isExternalCta = false,
  secondaryCtaLabel = FESTIVE_CAMPAIGN.hero.secondaryCtaLabel,
  secondaryCtaTo = '#winter-hamper-builder',
  secondaryScrollToId = 'winter-hamper-builder',
  socialProof = FESTIVE_CAMPAIGN.hero.socialProof,
  quickPills = FESTIVE_CAMPAIGN.slides[0].quickPills,
  heroImageUrl = '',
  heroImageAlt = 'Curated winter gift from The Gift Shelf',
  mobileImageUrl = '',
  showcaseLinkTo = '',
  showcaseTopChip = FESTIVE_CAMPAIGN.hero.topChipLabel,
  showcaseBottomPrice = FESTIVE_CAMPAIGN.hero.bottomChipPriceText,
  showcaseBottomAction = FESTIVE_CAMPAIGN.hero.bottomChipActionText,
  countdownEndTime,
  countdownLabel = 'Festive offer',
  onMouseEnter,
  onMouseLeave,
  footerSlot = null,
}) => {
  const { motionEnabled } = useWinterAmbience();
  const { featuredProducts = [], newArrivals = [] } = useMarketing();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [heroImageUrl, slideKey]);

  const fallbackProduct =
    featuredProducts.find((p) => p.images?.[0]?.url) ||
    newArrivals.find((p) => p.images?.[0]?.url) ||
    null;

  const resolvedDesktopImage = !imgFailed && heroImageUrl
    ? heroImageUrl
    : fallbackProduct?.images?.[0]?.url || '';
  const resolvedMobileImage = !imgFailed && mobileImageUrl
    ? mobileImageUrl
    : resolvedDesktopImage;
  const resolvedShowcaseTo =
    showcaseLinkTo ||
    (fallbackProduct?.slug ? `/products/${fallbackProduct.slug}` : FESTIVE_CAMPAIGN.hero.bottomChipFallbackTo);

  const heroFlakes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: `hf-${i}`,
        left: `${((i * 19.3) % 96) + 2}%`,
        size: i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2,
        opacity: i % 3 === 0 ? 0.4 : 0.25,
        duration: `${(11 + (i % 5) * 2.2).toFixed(1)}s`,
        delay: `${(i * -0.9).toFixed(2)}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10)}px`,
        hideOnMobile: i % 3 === 2,
      })),
    []
  );

  const handleSecondaryClick = (event) => {
    if (secondaryScrollToId) {
      const el = document.getElementById(secondaryScrollToId);
      if (el) {
        event.preventDefault();
        el.scrollIntoView({ behavior: motionEnabled ? 'smooth' : 'auto', block: 'start' });
      }
    }
  };

  const PrimaryCtaTag = isExternalCta ? 'a' : Link;
  const primaryCtaProps = isExternalCta
    ? { href: primaryCtaTo, target: '_blank', rel: 'noreferrer' }
    : { to: primaryCtaTo };

  const isSecondaryHash = secondaryCtaTo?.startsWith('#');
  const isSecondaryExternal = /^https?:\/\//.test(secondaryCtaTo || '');

  return (
    <section
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label="The Gift Shelf winter showcase"
      className={`relative z-10 overflow-hidden bg-gradient-to-br ${themeGradient} text-[#fffaf4] transition-colors duration-700`}
    >
      {/* Subtle dark left scrim so typography stays crisp on every slide palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-0 w-full bg-gradient-to-r from-[#081510]/[0.55] via-[#081510]/[0.2] to-transparent lg:w-3/5"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 z-0 h-80 w-80 rounded-full bg-[#166534]/[0.2] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 z-0 h-64 w-64 rounded-full bg-[#e8bd67]/[0.12] blur-3xl" />

      {/* Background Layer 1: Cinematic champagne-gold Santa sleigh arc (z-1) */}
      <SleighSkyLayer />

      {/* Background Layer 2: Soft drifting hero snowfall strictly behind text/buttons (z-2) */}
      {motionEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
          {heroFlakes.map((flake) => (
            <span
              key={flake.id}
              className={`hero-ambient-flake ${flake.hideOnMobile ? 'hidden sm:block' : 'block'}`}
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                '--hf-opacity': flake.opacity,
                '--hf-dur': flake.duration,
                '--hf-delay': flake.delay,
                '--hf-drift': flake.drift,
              }}
            />
          ))}
        </div>
      )}

      {/* Foreground Content Layer (z-10) */}
      <div className="container-tgs relative z-10 grid min-h-[440px] items-center gap-7 pb-8 pt-10 sm:min-h-[540px] sm:gap-8 sm:pb-10 sm:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
        {/* Left: Animated per-slide narrative copy, CTAs, social proof & quick pills */}
        <div key={slideKey} className="animate-fade-in relative z-10 min-w-0 max-w-2xl">
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#e8bd67]/[0.45] bg-[#0b2019]/[0.65] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f9edcf] backdrop-blur-sm sm:gap-2 sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]">
            <HiOutlineSparkles size={13} className="shrink-0 text-[#e8bd67]" />
            <span className="truncate">{badge}</span>
          </span>

          <h1 className="mt-4 break-words font-display text-[1.95rem] font-semibold leading-[1.1] tracking-tight text-[#fffaf4] drop-shadow-[0_2px_18px_rgba(0,0,0,0.3)] sm:mt-5 sm:text-5xl lg:text-[3.45rem]">
            {title}
          </h1>

          <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-[#fffaf4]/[0.85] sm:mt-4 sm:text-base">
            {subtitle}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
            <PrimaryCtaTag
              {...primaryCtaProps}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f9edcf] via-[#f3d59b] to-[#e8bd67] px-6 py-3.5 text-sm font-bold text-[#402820] shadow-[0_14px_30px_-12px_rgba(232,189,103,0.48)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105"
            >
              {primaryCtaLabel}
              <HiOutlineArrowRight size={17} />
            </PrimaryCtaTag>

            {isSecondaryHash ? (
              <a
                href={secondaryCtaTo}
                onClick={handleSecondaryClick}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.28] bg-[#0b2019]/[0.5] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#f3d59b]/[0.6] hover:bg-white/[0.15]"
              >
                <HiOutlineCube size={17} />
                {secondaryCtaLabel}
              </a>
            ) : isSecondaryExternal ? (
              <a
                href={secondaryCtaTo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.28] bg-[#0b2019]/[0.5] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#f3d59b]/[0.6] hover:bg-white/[0.15]"
              >
                {secondaryCtaLabel}
              </a>
            ) : (
              <Link
                to={secondaryCtaTo}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.28] bg-[#0b2019]/[0.5] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#f3d59b]/[0.6] hover:bg-white/[0.15]"
              >
                {secondaryCtaLabel}
              </Link>
            )}
          </div>

          {/* Clean social-proof strip right below CTAs */}
          {socialProof?.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#f9edcf]/[0.92]">
              {socialProof.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-3">
                  <span>{item}</span>
                  {idx < socialProof.length - 1 && (
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#e8bd67]/[0.65]" />
                  )}
                </span>
              ))}
            </div>
          )}

          {/* Festive countdown timer */}
          {countdownEndTime && (
            <Countdown endTime={countdownEndTime} label={countdownLabel || 'Festive offer'} />
          )}

          {/* Responsive quick-filter pills — zero horizontal overflow on mobile */}
          {quickPills?.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {quickPills.map((pill) => (
                <Link
                  key={`${slideKey}-${pill.label}`}
                  to={pill.to}
                  className="whitespace-nowrap rounded-full border border-white/[0.2] bg-[#0b1f18]/[0.55] px-3 py-1.5 text-[11px] font-medium text-[#fffaf4]/[0.92] backdrop-blur-sm transition-colors duration-200 hover:border-[#e8bd67] hover:bg-[#e8bd67] hover:text-[#402820] sm:px-3.5 sm:text-xs"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right: Framed product/editorial showcase with two corner floating chips */}
        {resolvedDesktopImage && (
          <div key={`media-${slideKey}`} className="animate-fade-in relative z-10 mx-auto w-full max-w-md lg:max-w-none">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_center,rgba(232,189,103,0.28)_0%,rgba(232,189,103,0.08)_46%,transparent_75%)] blur-2xl"
            />

            <div className="relative">
              {/* Top-left floating chip */}
              <span className="pointer-events-none absolute -top-3 left-3 z-20 hidden items-center rounded-full border border-[#e8bd67]/[0.5] bg-[#fffaf4]/[0.95] px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.02em] text-[#402820] shadow-[0_10px_24px_-8px_rgba(4,12,9,0.55)] backdrop-blur-md sm:inline-flex">
                {showcaseTopChip}
              </span>

              <div className="relative overflow-hidden rounded-2xl border border-[#e8bd67]/[0.45] bg-[#123328] p-1.5 shadow-[0_30px_70px_-20px_rgba(4,12,9,0.88)] ring-1 ring-white/[0.1]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl lg:aspect-[5/4]">
                  <picture>
                    {resolvedMobileImage && <source media="(max-width: 767px)" srcSet={resolvedMobileImage} />}
                    <img
                      src={resolvedDesktopImage}
                      alt={heroImageAlt}
                      loading="eager"
                      decoding="async"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </picture>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 shadow-[inset_0_0_48px_rgba(12,32,24,0.42)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0b2019]/[0.35] via-transparent to-[#e8bd67]/[0.1]"
                  />
                </div>
              </div>

              {/* Bottom-right clickable offer chip */}
              <Link
                to={resolvedShowcaseTo}
                className="group absolute -bottom-3 right-3 z-20 hidden items-center gap-2 rounded-full border border-[#e8bd67]/[0.6] bg-[#402820]/[0.95] px-4 py-2 text-xs font-semibold text-[#fdf6e7] shadow-[0_12px_28px_-8px_rgba(4,12,9,0.65)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5c1422] sm:inline-flex"
              >
                <span className="text-[#f3d59b]">{showcaseBottomPrice}</span>
                <span aria-hidden="true" className="text-white/[0.35]">→</span>
                <span className="group-hover:text-white">{showcaseBottomAction}</span>
              </Link>

              {/* Stacked mobile chips below the image (zero subject overlap) */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:hidden">
                <span className="inline-flex items-center rounded-full border border-[#e8bd67]/[0.4] bg-[#fffaf4]/[0.95] px-3 py-1 text-[11px] font-semibold text-[#402820]">
                  {showcaseTopChip}
                </span>
                <Link
                  to={resolvedShowcaseTo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e8bd67]/[0.5] bg-[#402820]/[0.9] px-3 py-1 text-[11px] font-semibold text-[#fdf6e7]"
                >
                  <span className="text-[#f3d59b]">{showcaseBottomPrice}</span>
                  <span>→ {showcaseBottomAction}</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {footerSlot}
    </section>
  );
};

export default SantaGiftHero;
