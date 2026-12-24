import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getCategoryBySlugApi } from '../api/categoryApi.js';
import { getProductsApi } from '../api/productApi.js';
import ProductGrid from '../components/product/ProductGrid.jsx';
import ProductDiscoveryFilters from '../components/product/ProductDiscoveryFilters.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';

const PAGE_SIZE = 24;

const CategoryDetailPage = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  useEffect(() => {
    setBannerFailed(false);
  }, [category?._id]);

  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const filters = {
    search: searchParams.get('search') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
  };

  const hasBanner = Boolean(category?.banner?.url) && !bannerFailed;

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setIsLoading(true);
        const { data } = await getCategoryBySlugApi(slug);
        setCategory(data.data.category);
      } catch (err) {
        setError('Category not found');
        console.error('Failed to fetch category:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategory();
  }, [slug]);

  useEffect(() => {
    if (!category) return;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page, category]);

  useEffect(() => {
    if (!category) return;

    const isInitialLoad = products.length === 0;
    if (isInitialLoad) setIsLoading(true);
    else setIsFetching(true);

    const params = {
      category: category._id,
      limit: PAGE_SIZE,
      page,
      sort: filters.sort,
    };
    if (filters.search) params.search = filters.search;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;

    const isTextDriven = Boolean(filters.search);
    const timeoutId = setTimeout(() => {
      getProductsApi(params)
        .then(({ data }) => {
          setProducts(data.data.products);
          setTotal(data.data.total);
          setTotalPages(data.data.totalPages || 1);
        })
        .catch((err) => {
          console.error('Failed to fetch products:', err);
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
        })
        .finally(() => {
          setIsLoading(false);
          setIsFetching(false);
        });
    }, isTextDriven ? 300 : 0);

    return () => clearTimeout(timeoutId);
  }, [category, searchParams]);

  const updateFilters = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!Object.prototype.hasOwnProperty.call(patch, 'page')) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams({});

  const hasActiveFilters = Boolean(filters.search || filters.minPrice || filters.maxPrice);

  if (isLoading && !category) {
    return <Loader fullScreen />;
  }

  if (error || !category) {
    return (
      <div className="container-tgs py-16">
        <EmptyState
          title="Category not found"
          description="This collection may have moved. Browse our categories to find the perfect gift."
          action={
            <Link to="/categories" className="btn-primary inline-flex items-center px-5 py-2.5">
              Browse categories
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-tgs page-shell">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#402820]/[0.45]">
        <Link to="/" className="transition-colors hover:text-[#8e1b32]">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/categories" className="transition-colors hover:text-[#8e1b32]">Categories</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#402820]/[0.7]">{category.name}</span>
      </nav>

      <header className={`page-banner ${hasBanner ? 'grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14' : ''}`}>
        <div>
          {category.parentCategory && (
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#402820]/[0.45]">
              {category.parentCategory.name}
            </p>
          )}
          <p className="page-eyebrow">The category edit</p>
          <h1 className="page-title">{category.name}</h1>
          {category.description && (
            <p className="page-lead">{category.description}</p>
          )}
          {!isLoading && (
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#402820]/[0.45]">
              {total} gift{total === 1 ? '' : 's'}
              {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ''}
            </p>
          )}
        </div>

        {category.banner?.url && (
          <div className="relative hidden aspect-[16/10] overflow-hidden border border-[#402820]/[0.1] bg-[#efe6da] lg:block">
            <img
              src={category.banner.url}
              alt={category.name}
              className="h-full w-full object-cover object-center"
              onError={() => setBannerFailed(true)}
            />
          </div>
        )}
      </header>

      <ProductDiscoveryFilters
        filters={filters}
        categories={[]}
        onChange={updateFilters}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
        showCategoryFilter={false}
      />

      {isLoading ? (
        <Loader />
      ) : products.length > 0 ? (
        <>
          <div className={isFetching ? 'pointer-events-none opacity-50 transition-opacity' : 'transition-opacity'}>
            <ProductGrid products={products} />
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={(nextPage) => updateFilters({ page: String(nextPage) })} />
        </>
      ) : (
        <EmptyState
          title="No gifts in this collection yet"
          description={
            hasActiveFilters
              ? 'Try adjusting your filters within this collection.'
              : 'We are curating new gifts for this collection. Explore other categories in the meantime.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {hasActiveFilters && <Button onClick={clearFilters}>Clear filters</Button>}
              <Link to="/categories" className="btn-primary inline-flex items-center px-5 py-2.5">
                Browse all categories
              </Link>
            </div>
          }
        />
      )}
    </div>
  );
};

export default CategoryDetailPage;
