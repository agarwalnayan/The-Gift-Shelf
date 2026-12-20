import { Link } from 'react-router-dom';
import ProductCard from '../product/ProductCard.jsx';
import { HiOutlineArrowRight, HiOutlineGift, HiOutlineSparkles } from 'react-icons/hi2';

/**
 * CampaignSection - Reusable festival/campaign section for homepage
 * Renders only when an active festival has homepage visibility enabled
 * Uses the existing Festival system - never hardcoded to specific festivals
 */
const CampaignSection = ({ festival }) => {
  // Hide section if no festival or homepage visibility not enabled
  if (!festival || !festival.homepage?.showOnHomepage) {
    return null;
  }

  const {
    desktopBanner,
    mobileBanner,
    homepage,
  } = festival;

  const banner = mobileBanner?.url || desktopBanner?.url;
  const title = homepage?.title || festival.name;
  const subtitle = homepage?.subtitle;
  const ctaText = homepage?.ctaText;
  const ctaLink = homepage?.ctaLink;
  const products = homepage?.products || [];

  return (
    <section className="relative overflow-hidden bg-[#f8efe5] px-4 py-10 sm:px-6 sm:py-14">
      <div aria-hidden="true" className="absolute inset-0 winter-linen opacity-50" />
      <div className="container-tgs relative">
        <div className="overflow-hidden rounded-[2rem] border border-[#8e1b32]/10 bg-white shadow-[0_30px_80px_-45px_rgba(70,35,30,.55)]">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[300px] overflow-hidden bg-[#12372a] sm:min-h-[420px]">
              {banner && (
                <img
                  src={banner}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#12372a]/70 via-[#12372a]/25 to-[#8e1b32]/20" />
              <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#26130e]/65 to-transparent" />
              <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                <HiOutlineSparkles size={14} className="text-[#f3d59b]" />
                The seasonal edit
              </div>
            </div>

            <div className="relative overflow-hidden bg-gradient-to-br from-[#12372a] via-[#166534] to-[#8e1b32] p-6 text-white sm:p-8 lg:p-10">
              <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#f3d59b]/20 blur-3xl" />
              <div className="relative flex h-full flex-col justify-center">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#f3d59b]">
                  <HiOutlineGift size={15} />
                  Curated for the season
                </span>
                <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-4 max-w-lg text-sm leading-6 text-white/75 sm:text-base">
                    {subtitle}
                  </p>
                )}
                {ctaText && ctaLink && (
                  <Link
                    to={ctaLink}
                    className="group mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-[#f3d59b] px-6 py-3.5 text-sm font-bold text-[#402820] shadow-lg transition-all hover:-translate-y-1 hover:bg-white"
                  >
                    {ctaText}
                    <HiOutlineArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {products.length > 0 && (
            <div className="border-t border-[#8e1b32]/10 bg-[#fffaf4] p-5 sm:p-7">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#8e1b32]">Selected winter gifts</p>
              <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-hide sm:gap-5">
                {products.map((product) => (
                  <div key={product._id} className="w-[calc(50%-8px)] min-w-[160px] shrink-0 snap-start sm:w-[calc(25%-15px)] sm:min-w-[190px]">
                    <ProductCard product={product} compact />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CampaignSection;
