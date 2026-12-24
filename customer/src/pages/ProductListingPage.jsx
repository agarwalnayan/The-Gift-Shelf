import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProductsApi, getCategoriesApi } from '../api/productApi.js';
import { useMarketing } from '../context/MarketingContext.jsx';
import ProductGrid from '../components/product/ProductGrid.jsx';
import ProductDiscoveryFilters from '../components/product/ProductDiscoveryFilters.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';

const PAGE_SIZE = 24;

const ProductListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { featuredOccasions = [], featuredRecipients = [], featuredCollections = [], allCollections = [] } = useMarketing();
  const collectionOptions = allCollections.length > 0 ? allCollections : featuredCollections;
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const filters = {
    category: searchParams.get('category') || '',
    occasion: searchParams.get('occasion') || '',
    recipient: searchParams.get('recipient') || '',
    collection: searchParams.get('collection') || '',
    search: searchParams.get('search') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    featured: searchParams.get('featured') || '',
    personalization: searchParams.get('personalization') || '',
    sort: searchParams.get('sort') || 'newest',
  };

  useEffect(() => {
    getCategoriesApi().then(({ data }) => setCategories(data.data.categories));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const isInitialLoad = products.length === 0;
    if (isInitialLoad) setIsLoading(true);
    else setIsFetching(true);
    setLoadError(false);

    const params = { limit: PAGE_SIZE, page, sort: filters.sort };
    if (filters.category) params.category = filters.category;
    if (filters.occasion) params.occasion = filters.occasion;
    if (filters.recipient) params.recipient = filters.recipient;
    if (filters.collection) params.collection = filters.collection;
    if (filters.search) params.search = filters.search;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.featured) params.featured = filters.featured;
    if (filters.personalization) params.personalization = filters.personalization;

    const isTextDriven = Boolean(filters.search);
    const timeoutId = setTimeout(() => {
      getProductsApi(params, { signal: controller.signal })
        .then(({ data }) => {
          if (cancelled) return;
          setProducts(data.data.products);
          setTotal(data.data.total);
          setTotalPages(data.data.totalPages || 1);
        })
        .catch((error) => {
          if (cancelled) return;
          console.error('Failed to load products:', error);
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
          setLoadError(true);
        })
        .finally(() => {
          if (cancelled) return;
          setIsLoading(false);
          setIsFetching(false);
        });
    }, isTextDriven ? 300 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, retryCount]);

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

  const hasActiveFilters = Boolean(
    filters.category ||
      filters.occasion ||
      filters.recipient ||
      filters.collection ||
      filters.search ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.featured ||
      filters.personalization
  );

  const occasionName = featuredOccasions.find((o) => o.slug === filters.occasion)?.name;
  const recipientName = featuredRecipients.find((r) => r.slug === filters.recipient)?.name;
  const collectionName = collectionOptions.find((c) => c.slug === filters.collection)?.name;
  const categoryName = categories.find((c) => c._id === filters.category)?.name;

  const pageTitle = (() => {
    if (filters.search) return `Results for "${filters.search}"`;
    if (filters.personalization === 'true') return 'Personalized Gifts';
    if (filters.featured === 'true') return 'Best Loved Gifts';
    if (collectionName) return collectionName;
    if (occasionName) return `Gifts for ${occasionName}`;
    if (recipientName) return `Gifts for ${recipientName}`;
    if (categoryName) return categoryName;
    return 'Shop All Gifts';
  })();

  return (
    <div className="container-tgs page-shell">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#402820]/[0.45]">
        <Link to="/" className="transition-colors hover:text-[#8e1b32]">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#402820]/[0.7]">{pageTitle}</span>
      </nav>

      <header className="page-banner">
        <p className="page-eyebrow">The Gifting Edit</p>
        <h1 className="page-title">{pageTitle}</h1>
        {!isLoading && !loadError && (
          <p className="page-lead">
            {total} thoughtful gift{total === 1 ? '' : 's'} ready to personalise
            {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ''}
          </p>
        )}
      </header>

      <ProductDiscoveryFilters
        filters={filters}
        categories={categories}
        onChange={updateFilters}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {isLoading ? (
        <Loader fullScreen />
      ) : loadError ? (
        <EmptyState
          title="We couldn’t load gifts"
          description="Please check your connection and try again."
          action={<Button onClick={() => setRetryCount((count) => count + 1)}>Try again</Button>}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No gifts found"
          description={
            hasActiveFilters
              ? 'Try adjusting your filters — or explore our full collection.'
              : 'Check back soon — we are always adding thoughtful new gifts.'
          }
          action={
            hasActiveFilters ? (
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={clearFilters}>Clear filters</Button>
                <Link to="/categories" className="btn-secondary inline-flex items-center px-5 py-2.5">
                  Browse categories
                </Link>
              </div>
            ) : (
              <Link to="/categories" className="btn-primary inline-flex items-center px-5 py-2.5">
                Browse categories
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className={isFetching ? 'opacity-50 pointer-events-none transition-opacity' : 'transition-opacity'}>
            <ProductGrid products={products} />
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={(nextPage) => updateFilters({ page: String(nextPage) })} />
        </>
      )}
    </div>
  );
};

export default ProductListingPage;
