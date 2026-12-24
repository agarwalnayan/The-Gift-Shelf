import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';

/**
 * Price edits — three quiet, image-led doorways into the catalogue.
 */
const BudgetCollections = ({ collections }) => {
  if (!collections || collections.length === 0) return null;

  const buildLink = (collection) => {
    const params = new URLSearchParams();
    if (collection.minPrice !== undefined && collection.minPrice !== null && collection.minPrice !== '') {
      params.set('minPrice', collection.minPrice);
    }
    if (collection.maxPrice !== undefined && collection.maxPrice !== null && collection.maxPrice !== '') {
      params.set('maxPrice', collection.maxPrice);
    }
    const query = params.toString();
    return query ? `/products?${query}` : '/products';
  };

  return (
    <div>
      <div className="mb-9 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="tgs-kicker">Thoughtful at every price</p>
          <h2 className="mt-3 font-display text-[2rem] font-medium leading-[1.04] tracking-[-0.02em] text-[#2a1d17] sm:text-[2.75rem]">
            Gifts for every kind of{' '}
            <em className="font-normal italic text-[#742029]">budget.</em>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#402820]/[0.6]">
            Beautifully considered picks, whether it is a small thank-you or a grand gesture.
          </p>
        </div>
        <Link to="/products" className="tgs-link shrink-0 self-start sm:self-auto">
          Shop all gifts
          <HiOutlineArrowRight size={13} />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-3 lg:gap-x-8">
        {collections.slice(0, 3).map((collection, index) => (
          <Link
            key={collection._id || collection.label}
            to={buildLink(collection)}
            className="group flex flex-col"
          >
            <div className="relative aspect-[16/10] overflow-hidden border border-[#402820]/[0.1] bg-[#efe6da] sm:aspect-[4/3]">
              {collection.image?.url ? (
                <img
                  src={collection.image.url}
                  alt={collection.label}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center transition-transform duration-[1.2s] ease-out group-hover:scale-[1.045]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-3xl text-[#402820]/[0.2]">
                  {collection.label?.[0]}
                </div>
              )}
              <span className="absolute left-3 top-3 bg-[#fffdf8]/[0.95] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#2a1d17]">
                0{index + 1}
              </span>
            </div>

            <div className="flex items-end justify-between gap-4 border-b border-[#402820]/[0.12] pt-4 pb-1">
              <div>
                <h3 className="font-display text-[23px] font-medium leading-none text-[#2a1d17] transition-colors group-hover:text-[#742029]">
                  {collection.label}
                </h3>
                <p className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#402820]/[0.45]">
                  {collection.subtitle || 'Curated gifts in this range'}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#402820]/[0.18] text-[#742029] transition-colors group-hover:border-[#742029] group-hover:bg-[#742029] group-hover:text-[#fffaf4]">
                <HiOutlineArrowRight size={15} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BudgetCollections;
