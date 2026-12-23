import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import ProductCard from '../../product/ProductCard.jsx';

/**
 * Product section — a clean, centred heading followed by a 3-column editorial
 * grid with large landscape product photography (matching the rhythm of
 * leading gifting storefronts while staying in The Gift Shelf's palette).
 */
const ProductCarousel = ({ products, title, viewAllLink, viewAllText = 'View all' }) => {
  if (!products || products.length === 0) return null;

  const visibleProducts = products.slice(0, 6);

  return (
    <div>
      <div className="mb-7 flex flex-col items-center text-center sm:mb-9">
        {title && (
          <h2 className="font-display text-[1.55rem] font-semibold uppercase tracking-[0.02em] text-[#402820] sm:text-[1.8rem]">
            {title}
          </h2>
        )}
        <span aria-hidden="true" className="mt-3 h-px w-12 bg-[#c9a35a]/80" />
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-11 md:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
        {visibleProducts.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {viewAllLink && (
        <div className="mt-10 flex justify-center sm:mt-12">
          <Link
            to={viewAllLink}
            className="group inline-flex items-center gap-2 border-b border-[#402820]/30 pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2a1d17] transition-colors duration-300 hover:border-[#8e1b32] hover:text-[#8e1b32]"
          >
            {viewAllText}
            <HiOutlineArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default ProductCarousel;
