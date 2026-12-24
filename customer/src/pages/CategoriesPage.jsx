import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import { getCategoriesApi } from '../api/productApi.js';
import Loader from '../components/common/Loader.jsx';
import CategoryCard from '../components/home/ui/CategoryCard.jsx';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getCategoriesApi()
      .then(({ data }) => setCategories(data.data.categories))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="container-tgs page-shell">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#402820]/[0.45]">
        <Link to="/" className="transition-colors hover:text-[#8e1b32]">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#402820]/[0.7]">Categories</span>
      </nav>

      <header className="page-banner">
        <p className="page-eyebrow">Explore the shelf</p>
        <h1 className="page-title">
          Shop by <em className="font-normal italic text-[#742029]">category</em>
        </h1>
        <p className="page-lead">
          Find the right kind of thoughtful — from everyday keepsakes to celebration-ready hampers.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-5 lg:gap-x-8">
        {categories.map((category) => (
          <CategoryCard key={category._id} category={category} className="w-full" />
        ))}
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#402820]/[0.12] pt-7 sm:flex-row sm:items-center">
        <p className="max-w-lg font-display text-xl font-medium italic leading-snug text-[#402820]/[0.8] sm:text-2xl">
          Not sure where to begin? Browse every gift on the shelf.
        </p>
        <Link to="/products" className="tgs-link shrink-0">
          Shop all gifts
          <HiOutlineArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
};

export default CategoriesPage;
