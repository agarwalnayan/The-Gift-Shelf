import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift, HiOutlineSparkles } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';

const DEFAULT_BUDGETS = [
  { key: 'under-499', label: 'Under ₹499', minPrice: '', maxPrice: '499' },
  { key: 'under-999', label: 'Under ₹999', minPrice: '', maxPrice: '999' },
  { key: 'under-1999', label: 'Under ₹1,999', minPrice: '', maxPrice: '1999' },
  { key: 'luxury', label: '₹2,000 & Above', minPrice: '2000', maxPrice: '' },
];

/**
 * Data-driven Gift Finder wired exclusively to real CatalogMaster recipients,
 * occasions, and BudgetCollections so every match query returns genuine products.
 */
const GiftFinder = () => {
  const navigate = useNavigate();
  const { featuredRecipients = [], featuredOccasions = [], budgetCollections = [] } = useMarketing();

  const budgetOptions = useMemo(() => {
    if (budgetCollections.length > 0) {
      return budgetCollections.map((b) => ({
        key: b.tier || b._id,
        label: b.label,
        minPrice: b.minPrice ? String(b.minPrice) : '',
        maxPrice: b.maxPrice ? String(b.maxPrice) : '',
      }));
    }
    return DEFAULT_BUDGETS;
  }, [budgetCollections]);

  const [selectedRecipient, setSelectedRecipient] = useState('');
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [selectedBudget, setSelectedBudget] = useState('');
  const [onlyPersonalizable, setOnlyPersonalizable] = useState(false);

  const findGifts = () => {
    const params = new URLSearchParams();
    if (selectedRecipient) params.set('recipient', selectedRecipient);
    if (selectedOccasion) params.set('occasion', selectedOccasion);
    if (onlyPersonalizable) params.set('personalization', 'true');

    const budget = budgetOptions.find((b) => b.key === selectedBudget);
    if (budget?.minPrice) params.set('minPrice', budget.minPrice);
    if (budget?.maxPrice) params.set('maxPrice', budget.maxPrice);

    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
  };

  return (
    <section className="relative overflow-hidden bg-[#f5efe6] py-12 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#166534]/[0.08] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-[#8e1b32]/[0.08] blur-3xl" />

      <div className="container-tgs relative">
        <div className="overflow-hidden rounded-3xl border border-[#b78a3c]/[0.25] bg-white shadow-[0_26px_65px_-40px_rgba(64,40,32,0.45)]">
          <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
            <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0f2e23] via-[#12372a] to-[#5e1726] p-7 text-[#fffaf4] sm:p-9">
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#e8bd67]/[0.18] blur-3xl" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#f3d59b]/[0.3] bg-white/[0.1] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f9edcf]">
                  <HiOutlineSparkles size={13} className="text-[#e8bd67]" />
                  Concierge Finder
                </span>
                <h2 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  Find the gift that feels considered.
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-6 text-white/[0.75]">
                  Filter by real recipients, occasions, personalization, and price range from our live catalog.
                </p>
              </div>
              <div className="relative mt-8 flex items-center gap-3 border-t border-white/[0.15] pt-5 text-xs text-white/[0.7]">
                <HiOutlineGift size={18} className="shrink-0 text-[#e8bd67]" />
                <span>Leave any filter unselected to view a wider selection.</span>
              </div>
            </div>

            <div className="space-y-6 p-6 sm:p-9">
              {featuredRecipients.length > 0 && (
                <fieldset>
                  <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.65]">
                    Recipient
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={selectedRecipient === ''}
                      onClick={() => setSelectedRecipient('')}
                      className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                        selectedRecipient === ''
                          ? 'border-[#402820] bg-[#402820] text-[#fffaf4]'
                          : 'border-[#402820]/[0.15] bg-white text-[#402820]/[0.7] hover:border-[#8e1b32]/[0.4]'
                      }`}
                    >
                      Anyone
                    </button>
                    {featuredRecipients.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        aria-pressed={selectedRecipient === item.slug}
                        onClick={() => setSelectedRecipient(item.slug)}
                        className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                          selectedRecipient === item.slug
                            ? 'border-[#8e1b32] bg-[#8e1b32] text-white shadow-sm'
                            : 'border-[#402820]/[0.15] bg-white text-[#402820]/[0.7] hover:border-[#8e1b32]/[0.4] hover:text-[#8e1b32]'
                        }`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {featuredOccasions.length > 0 && (
                <fieldset>
                  <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.65]">
                    Occasion
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={selectedOccasion === ''}
                      onClick={() => setSelectedOccasion('')}
                      className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                        selectedOccasion === ''
                          ? 'border-[#402820] bg-[#402820] text-[#fffaf4]'
                          : 'border-[#402820]/[0.15] bg-white text-[#402820]/[0.7] hover:border-[#166534]/[0.4]'
                      }`}
                    >
                      Any occasion
                    </button>
                    {featuredOccasions.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        aria-pressed={selectedOccasion === item.slug}
                        onClick={() => setSelectedOccasion(item.slug)}
                        className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                          selectedOccasion === item.slug
                            ? 'border-[#166534] bg-[#166534] text-white shadow-sm'
                            : 'border-[#402820]/[0.15] bg-white text-[#402820]/[0.7] hover:border-[#166534]/[0.4] hover:text-[#166534]'
                        }`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.65]">
                  Budget
                </legend>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {budgetOptions.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={selectedBudget === option.key}
                      onClick={() => setSelectedBudget(selectedBudget === option.key ? '' : option.key)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                        selectedBudget === option.key
                          ? 'border-[#b78a3c] bg-[#f9edcf] text-[#402820] shadow-sm'
                          : 'border-[#402820]/[0.12] bg-[#faf6f0] text-[#402820]/[0.7] hover:border-[#b78a3c]/[0.5]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-4 border-t border-[#402820]/[0.1] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#402820]/[0.8]">
                  <input
                    type="checkbox"
                    checked={onlyPersonalizable}
                    onChange={(event) => setOnlyPersonalizable(event.target.checked)}
                    className="h-4 w-4 rounded border-[#402820]/[0.25] text-[#166534] focus:ring-[#166534]"
                  />
                  Personalizable gifts only
                </label>

                <button
                  type="button"
                  onClick={findGifts}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#12372a] to-[#8e1b32] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg sm:w-auto"
                >
                  Show matching gifts
                  <HiOutlineArrowRight className="transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GiftFinder;
