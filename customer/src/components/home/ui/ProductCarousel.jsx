import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import ProductCard from '../../product/ProductCard.jsx';

/**
 * Homepage product edit — split editorial heading, four-up product row.
 */
const ProductCarousel = ({
  products,
  title,
  eyebrow = 'Fresh from the studio',
  description,
  viewAllLink,
  viewAllText = 'View all',
  limit = 4,
  className = '',
}) => {
  if (!products || products.length === 0) return null;

  const visibleProducts = products.slice(0, limit);

  return (
    <div className={className}>
      <div className="mb-8 flex flex-col gap-5 sm:mb-11 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="tgs-kicker">{eyebrow}</p>
          {title && (
            <h2 className="mt-3 max-w-xl font-display text-[2rem] font-medium leading-[1.04] tracking-[-0.02em] text-[#2a1d17] sm:text-[2.75rem]">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#402820]/[0.6]">{description}</p>
          )}
        </div>
        {viewAllLink && (
          <Link to={viewAllLink} className="tgs-link shrink-0 self-start sm:self-auto">
            {viewAllText}
            <HiOutlineArrowRight size={13} />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
        {visibleProducts.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductCarousel;
