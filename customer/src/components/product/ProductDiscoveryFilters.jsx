import { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlineXMark, HiOutlineAdjustmentsHorizontal } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';

const sortOptions = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Price: Low to High', value: 'priceAsc' },
  { label: 'Price: High to Low', value: 'priceDesc' },
  { label: 'Top Rated', value: 'rating' },
];

const selectClass =
  'tgs-select bg-[right_0.85rem_center]';

const selectArrow =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%23402820' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E\")";

const ProductDiscoveryFilters = ({
  filters,
  categories = [],
  onChange,
  onClear,
  hasActiveFilters,
  showCategoryFilter = true,
}) => {
  const { featuredOccasions = [], featuredRecipients = [], featuredCollections = [], allCollections = [] } = useMarketing();
  const collectionOptions = allCollections.length > 0 ? allCollections : featuredCollections;
  const [isPriceOpen, setIsPriceOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState(filters.search);
  const [minPriceDraft, setMinPriceDraft] = useState(filters.minPrice);
  const [maxPriceDraft, setMaxPriceDraft] = useState(filters.maxPrice);

  useEffect(() => setSearchDraft(filters.search), [filters.search]);
  useEffect(() => setMinPriceDraft(filters.minPrice), [filters.minPrice]);
  useEffect(() => setMaxPriceDraft(filters.maxPrice), [filters.maxPrice]);

  const submitSearch = (event) => {
    event.preventDefault();
    onChange({ search: searchDraft.trim() });
  };

  const submitPriceFilters = (event) => {
    event.preventDefault();
    onChange({ minPrice: minPriceDraft, maxPrice: maxPriceDraft });
    setIsPriceOpen(false);
  };

  const activeChips = [
    filters.featured === 'true' && { key: 'featured', label: 'Staff picks', clear: { featured: '' } },
    filters.occasion && {
      key: 'occasion',
      label: featuredOccasions.find((o) => o.slug === filters.occasion)?.name || filters.occasion,
      clear: { occasion: '' },
    },
    filters.recipient && {
      key: 'recipient',
      label: featuredRecipients.find((r) => r.slug === filters.recipient)?.name || filters.recipient,
      clear: { recipient: '' },
    },
    filters.collection && {
      key: 'collection',
      label: collectionOptions.find((collection) => collection.slug === filters.collection)?.name || filters.collection,
      clear: { collection: '' },
    },
    filters.category && {
      key: 'category',
      label: categories.find((c) => c._id === filters.category)?.name || 'Category',
      clear: { category: '' },
    },
    filters.search && { key: 'search', label: `"${filters.search}"`, clear: { search: '' } },
    (filters.minPrice || filters.maxPrice) && {
      key: 'price',
      label:
        filters.minPrice && filters.maxPrice
          ? `₹${filters.minPrice} – ₹${filters.maxPrice}`
          : filters.minPrice
            ? `From ₹${filters.minPrice}`
            : `Up to ₹${filters.maxPrice}`,
      clear: { minPrice: '', maxPrice: '' },
    },
  ].filter(Boolean);

  const selectStyle = {
    backgroundImage: selectArrow,
  };

  return (
    <div className="mb-9 space-y-5 sm:mb-11">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form onSubmit={submitSearch} className="relative min-w-0 flex-1">
          <HiOutlineMagnifyingGlass
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#402820]/[0.4]"
            size={16}
          />
          <input
            type="search"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Search for the perfect gift…"
            aria-label="Search for gifts"
            className="input-field h-11 pl-10 pr-4"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value })}
            aria-label="Sort gifts"
            className={`${selectClass} w-auto min-w-[11.5rem]`}
            style={selectStyle}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsPriceOpen((open) => !open)}
            aria-expanded={isPriceOpen}
            aria-controls="price-filter-fields"
            className={`inline-flex h-11 shrink-0 items-center gap-1.5 border px-4 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
              filters.minPrice || filters.maxPrice
                ? 'border-[#12372a] bg-[#12372a] text-[#fffaf4]'
                : 'border-[#402820]/[0.2] bg-transparent text-[#402820]/[0.7] hover:border-[#402820]/[0.5] hover:text-[#2a1d17]'
            }`}
          >
            <HiOutlineAdjustmentsHorizontal size={15} />
            Price
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-11 shrink-0 items-center gap-1 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#402820]/[0.55] transition-colors hover:text-[#8e1b32]"
            >
              <HiOutlineXMark size={14} />
              Clear all
            </button>
          )}
        </div>
      </div>

      {(showCategoryFilter || featuredOccasions.length > 0 || featuredRecipients.length > 0 || collectionOptions.length > 0) && (
        <div className="grid grid-cols-2 gap-2.5 border-y border-[#402820]/[0.1] py-4 lg:grid-cols-4">
          {showCategoryFilter && (
            <select
              value={filters.category}
              onChange={(event) => onChange({ category: event.target.value })}
              aria-label="Filter by category"
              className={selectClass}
              style={selectStyle}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}

          {featuredOccasions.length > 0 && (
            <select
              value={filters.occasion}
              onChange={(event) => onChange({ occasion: event.target.value })}
              aria-label="Filter by occasion"
              className={selectClass}
              style={selectStyle}
            >
              <option value="">All Occasions</option>
              {featuredOccasions.map((occasion) => (
                <option key={occasion._id} value={occasion.slug}>
                  {occasion.name}
                </option>
              ))}
            </select>
          )}

          {featuredRecipients.length > 0 && (
            <select
              value={filters.recipient}
              onChange={(event) => onChange({ recipient: event.target.value })}
              aria-label="Filter by recipient"
              className={selectClass}
              style={selectStyle}
            >
              <option value="">All Recipients</option>
              {featuredRecipients.map((recipient) => (
                <option key={recipient._id} value={recipient.slug}>
                  {recipient.name}
                </option>
              ))}
            </select>
          )}

          {collectionOptions.length > 0 && (
            <select
              value={filters.collection}
              onChange={(event) => onChange({ collection: event.target.value })}
              aria-label="Filter by collection"
              className={selectClass}
              style={selectStyle}
            >
              <option value="">All Collections</option>
              {collectionOptions.map((collection) => (
                <option key={collection._id} value={collection.slug}>
                  {collection.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => onChange(chip.clear)}
              className="inline-flex items-center gap-1.5 border border-[#742029]/[0.2] bg-[#742029]/[0.05] px-3 py-1.5 text-[11px] font-medium text-[#742029] transition-colors hover:bg-[#742029]/[0.1]"
            >
              {chip.label}
              <HiOutlineXMark size={12} />
            </button>
          ))}
        </div>
      )}

      {isPriceOpen && (
        <form
          id="price-filter-fields"
          onSubmit={submitPriceFilters}
          className="flex flex-wrap items-end gap-3 border border-[#402820]/[0.12] bg-[#fffdf8] p-4 sm:p-5"
        >
          <div>
            <label htmlFor="min-price-filter" className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.5]">
              Min (₹)
            </label>
            <input
              id="min-price-filter"
              type="number"
              min={0}
              value={minPriceDraft}
              onChange={(event) => setMinPriceDraft(event.target.value)}
              className="input-field h-11 w-28"
            />
          </div>
          <div>
            <label htmlFor="max-price-filter" className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.5]">
              Max (₹)
            </label>
            <input
              id="max-price-filter"
              type="number"
              min={0}
              value={maxPriceDraft}
              onChange={(event) => setMaxPriceDraft(event.target.value)}
              className="input-field h-11 w-28"
            />
          </div>
          <button type="submit" className="btn-primary h-11 px-5 py-0 text-[14px]">
            Apply price
          </button>
        </form>
      )}
    </div>
  );
};

export default ProductDiscoveryFilters;
