import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import { getCategoriesApi } from '../api/productApi.js';
import Loader from '../components/common/Loader.jsx';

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
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#402820]/45">
        <Link to="/" className="transition-colors hover:text-[#8e1b32]">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#402820]/70">Categories</span>
      </nav>

      <header className="page-banner">
        <p className="page-eyebrow">Explore the Shelf</p>
        <h1 className="page-title">Shop by Category</h1>
        <p className="page-lead">Find the right kind of thoughtful — from everyday keepsakes to celebration-ready hampers.</p>
      </header>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category._id}
            to={`/categories/${category.slug}`}
            className="group flex flex-col"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] border border-[#402820]/10 bg-[#f4ede2] shadow-[0_16px_40px_-30px_rgba(42,29,23,0.55)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#c9a35a]/45 group-hover:shadow-[0_26px_50px_-30px_rgba(42,29,23,0.5)]">
              {category.image?.url ? (
                <img
                  src={category.image.url}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-4xl text-[#402820]/20">
                  {category.name?.[0]}
                </span>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1f1611]/45 to-transparent opacity-70" />
            </div>
            <div className="mt-3.5 flex items-start justify-between gap-3 px-1">
              <div>
                <h2 className="font-display text-[17px] font-medium leading-snug text-[#2a1d17] transition-colors group-hover:text-[#8e1b32]">
                  {category.name}
                </h2>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#402820]/45">
                  Explore gifts
                </p>
              </div>
              <HiOutlineArrowRight size={16} className="mt-1 shrink-0 text-[#8e1b32] opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesPage;
