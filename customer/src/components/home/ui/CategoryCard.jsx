import { Link } from 'react-router-dom';

/**
 * Arch-framed category tile — the storefront's recurring keepsake motif.
 */
const CategoryCard = ({ category, className = '' }) => {
  if (!category) return null;

  return (
    <Link
      to={`/categories/${category.slug}`}
      className={`group flex flex-col items-center ${className}`}
    >
      <div className="relative w-full max-w-[196px]">
        <div className="tgs-arch relative aspect-[3/4] overflow-hidden border border-[#c9a35a]/[0.45] bg-[#efe6da] p-[5px] transition-all duration-500 group-hover:border-[#8e1b32]/[0.45] group-hover:shadow-[0_22px_38px_-28px_rgba(64,40,32,0.55)]">
          <div className="tgs-arch h-full w-full overflow-hidden bg-[#e7dccd]">
            {category.image?.url ? (
              <img
                src={category.image.url}
                alt={category.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-display text-4xl text-[#402820]/[0.2]">
                {category.name?.[0]}
              </span>
            )}
          </div>
        </div>
        <span
          aria-hidden="true"
          className="absolute -top-1 left-1/2 hidden -translate-x-1/2 text-[10px] text-[#c9a35a] sm:block"
        >
          ✦
        </span>
      </div>

      <h3 className="mt-4 max-w-[190px] text-center font-display text-[16px] font-medium leading-[1.2] text-[#2a1d17] transition-colors duration-300 group-hover:text-[#742029] sm:text-[18px]">
        {category.name}
      </h3>
      <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#402820]/[0.45]">
        Explore gifts
      </p>
    </Link>
  );
};

export default CategoryCard;
