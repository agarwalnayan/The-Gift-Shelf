import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import CategoryCard from './ui/CategoryCard.jsx';

const FeaturedCategories = ({ categories }) => {
  if (!categories || categories.length === 0) return null;

  return (
    <div>
      <div className="mb-9 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="tgs-kicker">Find their kind of joy</p>
          <h2 className="mt-3 font-display text-[2rem] font-medium leading-[1.04] tracking-[-0.02em] text-[#2a1d17] sm:text-[2.75rem]">
            Shop by <em className="font-normal italic text-[#742029]">category</em>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#402820]/[0.6]">
            From keepsake jewellery to desk companions — begin with the kind of gift they will love.
          </p>
        </div>
        <Link to="/categories" className="tgs-link shrink-0">
          View all categories
          <HiOutlineArrowRight size={13} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-6 lg:gap-x-5">
        {categories.slice(0, 6).map((category) => (
          <CategoryCard key={category._id} category={category} className="w-full" />
        ))}
      </div>
    </div>
  );
};

export default FeaturedCategories;
