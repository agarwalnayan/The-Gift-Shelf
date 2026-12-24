import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';

/**
 * CategoryCard - editorial category tile:
 * warm framed image, serif title, quiet "Explore" line.
 */
const CategoryCard = ({ category, className = '' }) => {
  if (!category) return null;

  return (
    <Link
      to={`/categories/${category.slug}`}
      className={`group flex flex-col ${className}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-[#402820]/10 bg-[#f4ede2] shadow-[0_16px_40px_-30px_rgba(42,29,23,0.45)] transition-all duration-400 group-hover:-translate-y-1.5 group-hover:border-[#c9a35a]/40 group-hover:shadow-[0_28px_60px_-35px_rgba(42,29,23,0.5)]">
        {category.image?.url ? (
          <img
            src={category.image.url}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-4xl text-[#402820]/20">
            {category.name?.[0]}
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1f1611]/45 to-transparent opacity-70" />
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-2 px-1">
        <div className="min-w-0">
          <h3 className="font-display text-[16px] font-medium leading-snug text-[#2a1d17] transition-colors duration-300 group-hover:text-[#8e1b32] sm:text-[17px]">
            {category.name}
          </h3>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/45">
            Explore gifts
          </p>
        </div>
        <HiOutlineArrowRight
          size={15}
          aria-hidden="true"
          className="mt-1 shrink-0 text-[#8e1b32] opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
        />
      </div>
    </Link>
  );
};

export default CategoryCard;
