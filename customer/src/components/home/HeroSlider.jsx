import { useEffect, useState } from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';
import { FESTIVE_CAMPAIGN } from '../../config/festiveCampaign.js';
import SantaGiftHero from '../winter/SantaGiftHero.jsx';

/**
 * 4-slide emotional & conversion-focused Winter Gifting Hero Carousel.
 * - Rotates smoothly every 6.5s when ambient motion is enabled.
 * - Pauses automatically on hover and respects the global Navbar pause toggle.
 * - Dot indicators + subtle desktop arrows for effortless manual browsing.
 */
const HeroSlider = ({ isLoading }) => {
  const { motionEnabled } = useWinterAmbience();
  const { commerce } = useMarketing();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const slides = FESTIVE_CAMPAIGN.slides;

  useEffect(() => {
    if (slides.length <= 1 || !motionEnabled || isHovered) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length, motionEnabled, isHovered]);

  if (isLoading) {
    return (
      <section className="relative z-10 h-[480px] overflow-hidden bg-gradient-to-br from-[#0b2019] via-[#123328] to-[#2b1518] sm:h-[540px]">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/5 via-white/10 to-white/5" />
      </section>
    );
  }

  const goTo = (index) => setActiveIndex((index + slides.length) % slides.length);
  const activeSlide = slides[activeIndex];

  // Use WhatsApp concierge link on Slide 4 secondary CTA if configured in Admin
  const cleanWa = String(commerce?.whatsappNumber || '').replace(/\D/g, '');
  const secondaryTo =
    activeSlide.id === 'b2b-homestays' && cleanWa
      ? `https://wa.me/${cleanWa}?text=${encodeURIComponent('Hi The Gift Shelf! I would like a quote for bulk / homestay gifting.')}`
      : activeSlide.secondaryCta.to;

  const sliderControls = (
    <>
      <button
        type="button"
        onClick={() => goTo(activeIndex - 1)}
        aria-label="Previous hero slide"
        className="absolute left-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/22 bg-[#0b2019]/55 text-white backdrop-blur transition-colors hover:bg-[#e8bd67] hover:text-[#402820] lg:flex"
      >
        <HiChevronLeft size={18} />
      </button>
      <button
        type="button"
        onClick={() => goTo(activeIndex + 1)}
        aria-label="Next hero slide"
        className="absolute right-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/22 bg-[#0b2019]/55 text-white backdrop-blur transition-colors hover:bg-[#e8bd67] hover:text-[#402820] lg:flex"
      >
        <HiChevronRight size={18} />
      </button>

      <div className="relative z-20 flex items-center justify-center gap-2 pb-5 pt-2">
        {slides.map((slide, index) => {
          const isCurrent = index === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Slide ${index + 1}: ${slide.title}`}
              aria-current={isCurrent ? 'true' : undefined}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isCurrent ? 'w-8 bg-[#e8bd67]' : 'w-2 bg-white/35 hover:bg-white/75'
              }`}
            />
          );
        })}
      </div>
    </>
  );

  return (
    <SantaGiftHero
      slideKey={activeSlide.id}
      themeGradient={activeSlide.themeGradient}
      badge={activeSlide.badge}
      title={activeSlide.title}
      subtitle={activeSlide.subtitle}
      primaryCtaLabel={activeSlide.primaryCta.label}
      primaryCtaTo={activeSlide.primaryCta.to}
      secondaryCtaLabel={activeSlide.secondaryCta.label}
      secondaryCtaTo={secondaryTo}
      secondaryScrollToId={activeSlide.secondaryCta.scrollToId || null}
      socialProof={activeSlide.socialProof}
      quickPills={activeSlide.quickPills}
      heroImageUrl={activeSlide.image}
      mobileImageUrl={activeSlide.image}
      heroImageAlt={activeSlide.imageAlt}
      showcaseTopChip={activeSlide.topChip}
      showcaseBottomPrice={activeSlide.bottomChip.label}
      showcaseBottomAction={activeSlide.bottomChip.action}
      showcaseLinkTo={activeSlide.bottomChip.to}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      footerSlot={sliderControls}
    />
  );
};

export default HeroSlider;
