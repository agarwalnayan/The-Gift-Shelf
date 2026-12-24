import { memo } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';

/**
 * Reusable Section Header
 * Supports title, subtitle, and optional CTA button.
 */
const SectionHeader = memo(({ title, subtitle, ctaText, ctaLink, align = 'left', className = '' }) => {
  const alignmentStyles = {
    left: 'text-left items-start sm:items-end',
    center: 'text-center items-center',
    right: 'text-right items-end',
  };

  return (
    <div className={`mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:justify-between ${alignmentStyles[align]} ${className}`}>
      <div>
        {title && (
          <h2 className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.015em] text-[#2a1d17] sm:text-3xl">
            {title}
          </h2>
        )}
        {subtitle && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#402820]/[0.6]">{subtitle}</p>}
      </div>
      {ctaText && ctaLink && (
        <Link
          to={ctaLink}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#402820]/[0.2] bg-white/[0.6] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2a1d17] transition-all duration-300 hover:border-[#2a1d17] hover:bg-[#2a1d17] hover:text-[#fffaf4]"
        >
          {ctaText}
          <HiOutlineArrowRight size={13} />
        </Link>
      )}
    </div>
  );
});

SectionHeader.displayName = 'SectionHeader';

export default SectionHeader;
