import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift, HiOutlineHeart, HiOutlineSparkles } from 'react-icons/hi2';

const WHO_OPTIONS = [
  { value: 'partner', label: 'Partner' },
  { value: 'friend', label: 'Friend' },
  { value: 'family', label: 'Family' },
  { value: 'colleague', label: 'Colleague / Secret Santa' },
  { value: 'host', label: 'Host' },
];

const VIBE_OPTIONS = [
  { value: 'cozy', label: 'Cozy & Warm' },
  { value: 'sentimental', label: 'Sentimental' },
  { value: 'practical', label: 'Practical' },
  { value: 'festive', label: 'Festive' },
];

const BUDGET_OPTIONS = [
  { value: '499', label: 'Under ₹499', maxPrice: '499' },
  { value: '999', label: 'Under ₹999', maxPrice: '999' },
  { value: '1999', label: 'Under ₹1,999', maxPrice: '1999' },
  { value: 'luxury', label: 'Luxury Hampers', minPrice: '2000', search: 'hamper' },
];

const GiftFinder = () => {
  const navigate = useNavigate();
  const [who, setWho] = useState('partner');
  const [vibe, setVibe] = useState('sentimental');
  const [budget, setBudget] = useState('999');

  const selectedBudget = useMemo(
    () => BUDGET_OPTIONS.find((option) => option.value === budget) || BUDGET_OPTIONS[1],
    [budget]
  );

  const findGifts = () => {
    const params = new URLSearchParams();
    params.set('recipient', who);
    params.set('search', selectedBudget.search || vibe);
    if (selectedBudget.maxPrice) params.set('maxPrice', selectedBudget.maxPrice);
    if (selectedBudget.minPrice) params.set('minPrice', selectedBudget.minPrice);
    navigate(`/products?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden bg-[#f8efe5] px-4 py-10 sm:px-6 sm:py-14">
      <div aria-hidden="true" className="absolute inset-0 winter-linen opacity-60" />
      <div aria-hidden="true" className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#166534]/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#8e1b32]/10 blur-3xl" />

      <div className="container-tgs relative">
        <div className="overflow-hidden rounded-[2rem] border border-[#8e1b32]/10 bg-white/90 shadow-[0_30px_80px_-45px_rgba(70,35,30,.55)] backdrop-blur">
          <div className="grid lg:grid-cols-[.85fr_1.15fr]">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#12372a] via-[#166534] to-[#8e1b32] p-6 text-white sm:p-8">
              <div aria-hidden="true" className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#f3d59b]/20 blur-3xl" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em]">
                  <HiOutlineSparkles size={14} />
                  Gift finder
                </span>
                <h2 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  Find the gift that feels just right.
                </h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-white/75">
                  Tell us who you are celebrating, the feeling you want to create, and your budget.
                </p>
                <div className="mt-8 grid grid-cols-3 gap-2">
                  {[
                    [HiOutlineHeart, 'Thoughtful'],
                    [HiOutlineGift, 'Beautiful'],
                    [HiOutlineSparkles, 'Personal'],
                  ].map(([Icon, label]) => (
                    <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur">
                      <Icon size={18} className="mx-auto text-[#f3d59b]" />
                      <p className="mt-2 text-[11px] font-semibold">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="space-y-6">
                <fieldset>
                  <legend className="text-sm font-semibold text-[#402820]">Who is it for?</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {WHO_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={who === option.value}
                        onClick={() => setWho(option.value)}
                        className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                          who === option.value
                            ? 'border-[#8e1b32] bg-[#8e1b32] text-white shadow-md'
                            : 'border-[#402820]/15 bg-white text-[#402820]/65 hover:border-[#8e1b32]/40 hover:text-[#8e1b32]'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-sm font-semibold text-[#402820]">What feeling should it create?</legend>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {VIBE_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={vibe === option.value}
                        onClick={() => setVibe(option.value)}
                        className={`rounded-xl border px-3 py-3 text-xs font-semibold transition-all ${
                          vibe === option.value
                            ? 'border-[#166534] bg-[#166534]/10 text-[#166534] shadow-sm'
                            : 'border-[#402820]/10 bg-[#fffaf4] text-[#402820]/60 hover:border-[#166534]/30'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-sm font-semibold text-[#402820]">Choose a budget</legend>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {BUDGET_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={budget === option.value}
                        onClick={() => setBudget(option.value)}
                        className={`rounded-xl border px-3 py-3 text-xs font-semibold transition-all ${
                          budget === option.value
                            ? 'border-[#b78a3c] bg-[#f3d59b]/35 text-[#402820] shadow-sm'
                            : 'border-[#402820]/10 bg-white text-[#402820]/60 hover:border-[#b78a3c]/40'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <button
                  type="button"
                  onClick={findGifts}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8e1b32] to-[#166534] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
                >
                  Show my gift matches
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
