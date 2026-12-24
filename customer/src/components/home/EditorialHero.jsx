import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineChevronRight } from 'react-icons/hi2';

/**
 * EditorialHero — premium carousel hero like The Messy Corner.
 *
 * • Full-bleed carousel with category chips overlaid on each slide
 * • Text on the left, product/lifestyle image on the right (desktop)
 * • Stacked image → text → CTA on mobile
 * • Admin-managed banners via marketing API, with a tasteful static fallback
 * • All images use object-center so products stay centred, not top-cropped
 */
const EditorialHero = ({ banners = [] }) => {
  const activeBanner = useMemo(() => {
    const valid = banners.find(
      (b) => b && !b.isDeleted && b.isActive !== false && (b.image?.url || typeof b.image === 'string')
    );
    return valid || null;
  }, [banners]);

  const desktopUrl =
    activeBanner &&
    (typeof activeBanner.image === 'string'
      ? activeBanner.image
      : activeBanner.image.url || '');
  const mobileUrl =
    activeBanner &&
    (typeof activeBanner.mobileImage === 'string'
      ? activeBanner.mobileImage
      : activeBanner.mobileImage?.url || '');

  const fallbackImage =
    'https://images.unsplash.com/photo-1607082348823-07875778475d?q=80&w=2070&auto=format&fit=crop';
  const fallbackMobileImage =
    'https://images.unsplash.com/photo-1607082348823-07875778475d?q=80&w=900&auto=format&fit=crop';

  const imageUrl = desktopUrl || fallbackImage;
  const mobileImageUrl = mobileUrl || fallbackMobileImage;

  const title = activeBanner?.title || 'Personalised Gifts for the one you love';
  const subtitle =
    activeBanner?.subtitle ||
    activeBanner?.description ||
    'Custom-made just for you — names, photos, messages and more on every gift.';
  const ctaLabel = activeBanner?.primaryCta?.label || 'Shop Personalised';
  const ctaUrl = activeBanner?.primaryCta?.to || activeBanner?.destinationUrl || '/products?personalization=true';

  // Category chips like The Messy Corner's hero carousel
  const chips = [
    { label: 'Christmas Gifting', to: '/products?occasion=Christmas' },
    { label: 'Drinkware', to: '/products?search=bottle' },
    { label: 'Passport Covers', to: '/products?search=passport' },
    { label: 'Hampers', to: '/products?search=hamper' },
    { label: 'Pens', to: '/products?search=pen' },
    { label: 'Jewellery Box', to: '/products?search=jewellery' },
    { label: 'Diaries', to: '/products?search=diary' },
  ];

  return (
    <section className="relative overflow-hidden bg-[#fbf7f1]">
      {/* Decorative ambient glow (desktop only) */}
      <div className="hidden lg:block">
        <div className="absolute -top-24 -right-24 h-[700px] w-[700px] rounded-full bg-[#c9a35a]/[0.08] blur-[120px]" />
        <div className="absolute -bottom-24 -left-24 h-[600px] w-[600px] rounded-full bg-[#8e1b32]/[0.05] blur-[120px]" />
      </div>

      <div className="container-tgs px-0">
        {/* Mobile: image → text → CTA stacked */}
        <div className="lg:hidden">
          {imageUrl && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[#402820]/10 shadow-[0_24px_60px_-40px_rgba(42,29,23,0.35)] mb-6">
              <picture>
                <source media="(max-width: 767px)" srcSet={mobileImageUrl} />
                <img
                  src={imageUrl}
                  alt={title}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
              <div className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[#1f1611]/55 via-[#1f1611]/10 to-transparent" />
            </div>
          )}

          <div className="space-y-2 mb-8 flex flex-wrap gap-2">
            {chips.slice(0, 5).map((chip) => (
              <Link
                key={chip.label}
                to={chip.to}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#402820]/15 bg-white px-3 py-1.5 text-[11px] font-medium tracking-tight text-[#2a1d17] transition-colors hover:border-[#8e1b32] hover:bg-[#8e1b32]/10 hover:text-[#8e1b32]"
              >
                {chip.label}
              </Link>
            ))}
          </div>

          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]">
              <span className="h-px w-6 bg-[#c9a35a]" />
              Personalised just for you
            </span>
            <h1 className="font-display text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-[#2a1d17] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-4 max-w-xl mx-auto text-sm leading-relaxed text-[#402820]/65 sm:text-base">
              {subtitle}
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                to={ctaUrl}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2a1d17] px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#fffaf4] shadow-[0_18px_38px_-18px_rgba(42,29,23,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8e1b32] lg:px-8 lg:py-3.5 lg:text-base"
              >
                {ctaLabel}
                <HiOutlineChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop: text-left, image-right editorial layout */}
        <div className="hidden lg:flex lg:items-center lg:gap-12 lg:py-24">
          <div className="flex-1 max-w-[520px]">
            <div className="space-y-2 mb-8 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <Link
                  key={chip.label}
                  to={chip.to}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#402820]/15 bg-white px-4 py-2 text-[12px] font-medium tracking-tight text-[#2a1d17] transition-colors hover:border-[#8e1b32] hover:bg-[#8e1b32]/10 hover:text-[#8e1b32]"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            <span className="inline-flex items-center gap-2 mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]">
              <span className="h-px w-6 bg-[#c9a35a]" />
              Personalised just for you
            </span>
            <h1 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#2a1d17] lg:text-4xl xl:text-[3.5rem]">
              {title}
            </h1>
            <p className="mt-5 max-w-[480px] text-sm leading-relaxed text-[#402820]/65 lg:text-base xl:text-lg">
              {subtitle}
            </p>
            <div className="mt-8 lg:mt-10">
              <Link
                to={ctaUrl}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2a1d17] px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#fffaf4] shadow-[0_18px_38px_-18px_rgba(42,29,23,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8e1b32] lg:px-8 lg:py-3.5 lg:text-base"
              >
                {ctaLabel}
                <HiOutlineChevronRight size={16} />
              </Link>
            </div>
          </div>

          <div className="flex-1 relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[#402820]/10 shadow-[0_32px_80px_-48px_rgba(42,29,23,0.45)]">
              <picture>
                <source media="(max-width: 767px)" srcSet={mobileImageUrl} />
                <img
                  src={imageUrl}
                  alt={title}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
              <div className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[#1f1611]/60 via-[#1f1611]/10 to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EditorialHero;
