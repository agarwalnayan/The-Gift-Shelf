import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineCheck, HiOutlineGift, HiOutlinePencilSquare, HiOutlineSparkles } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';
import { useMarketing } from '../../context/MarketingContext.jsx';

const ORDER_NOTE_KEY = 'tgs_gift_order_note';

/**
 * Multi-gift bundle builder backed 100% by real catalog products and the
 * real Order.giftMessage field (synced to checkout via tgs_gift_order_note).
 * Avoids any unimplemented box-style or fake gift-wrap discount claims.
 */
const WinterHamperBuilder = ({ products = [] }) => {
  const { addItem } = useCart();
  const { commerce } = useMarketing();
  const [selectedIds, setSelectedIds] = useState([]);
  const [note, setNote] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem(ORDER_NOTE_KEY) || '' : ''
  );
  const [isAdding, setIsAdding] = useState(false);

  // Only offer products that don't require mandatory customization fields
  const eligibleProducts = useMemo(
    () =>
      products
        .filter((product) => {
          const hasRequiredCustomization = (product.customizationOptions || []).some(
            (opt) => opt.isEnabled && opt.isRequired
          );
          return !hasRequiredCustomization;
        })
        .slice(0, 8),
    [products]
  );

  const selectedProducts = useMemo(
    () => eligibleProducts.filter((product) => selectedIds.includes(product._id)),
    [eligibleProducts, selectedIds]
  );

  const bundleTotal = selectedProducts.reduce((sum, product) => {
    const unitPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
    return sum + (unitPrice ?? 0);
  }, 0);

  const freeShippingThreshold = commerce?.freeShippingThreshold ?? 999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - bundleTotal);

  const toggleProduct = (productId) => {
    setSelectedIds((current) => {
      if (current.includes(productId)) return current.filter((id) => id !== productId);
      if (current.length >= 4) {
        toast.error('Select up to 4 gifts at a time.');
        return current;
      }
      return [...current, productId];
    });
  };

  const addSelectionToBag = async () => {
    if (selectedProducts.length < 2) {
      toast.error('Select at least 2 gifts to add together.');
      return;
    }

    setIsAdding(true);
    try {
      if (note.trim()) {
        localStorage.setItem(ORDER_NOTE_KEY, note.trim());
      }
      for (const product of selectedProducts) {
        const effectivePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
        await addItem(product._id, 1, {
          product: { ...product, finalPrice: effectivePrice },
        });
      }
      toast.success(`Added ${selectedProducts.length} gifts to your bag.`);
      setSelectedIds([]);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add gifts. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  if (eligibleProducts.length < 2) return null;

  return (
    <section
      id="winter-hamper-builder"
      className="relative scroll-mt-24 overflow-hidden bg-[#12372a] py-12 text-[#fffaf4] sm:py-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#e8bd67]/[0.12] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#8e1b32]/[0.2] blur-3xl" />

      <div className="container-tgs relative">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f3d59b]">
              <HiOutlineSparkles size={14} />
              Pair &amp; Gift Together
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Build a Custom Gift Selection</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-white/[0.7]">
            Select 2–4 ready-to-ship favorites, include an optional order message, and add them to your bag in one click.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-white/[0.12] bg-white/[0.06] p-4 backdrop-blur-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d59b]">
              Choose 2–4 gifts ({selectedProducts.length} selected)
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {eligibleProducts.map((product) => {
                const selected = selectedIds.includes(product._id);
                const price = product.discountPrice > 0 ? product.discountPrice : product.price;
                return (
                  <button
                    key={product._id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleProduct(product._id)}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                      selected
                        ? 'border-[#f3d59b] bg-white/[0.15] shadow-lg ring-1 ring-[#f3d59b]/[0.6]'
                        : 'border-white/[0.12] bg-black/[0.15] hover:-translate-y-0.5 hover:border-white/[0.3]'
                    }`}
                  >
                    <div className="aspect-square w-full overflow-hidden bg-black/[0.2]">
                      <img
                        src={product.images?.[0]?.url}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3">
                      <p className="line-clamp-2 text-xs font-medium text-white">{product.name}</p>
                      <p className="mt-1 text-xs font-semibold text-[#f3d59b]">₹{price}</p>
                    </div>
                    {selected && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#f3d59b] text-[#12372a] shadow-md">
                        <HiOutlineCheck size={14} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-[#b78a3c]/[0.25] bg-[#fffaf4] p-6 text-[#402820] shadow-[0_24px_60px_-32px_rgba(0,0,0,0.65)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8e1b32] text-white">
                <HiOutlineGift size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">Your Selection</p>
                <p className="text-xs text-[#402820]/[0.55]">{selectedProducts.length} of 4 gifts chosen</p>
              </div>
            </div>

            <div className="mt-4 min-h-[104px] rounded-2xl border border-dashed border-[#402820]/[0.15] bg-white p-4">
              {selectedProducts.length === 0 ? (
                <p className="py-5 text-center text-xs text-[#402820]/[0.45]">Select items on the left to build your set.</p>
              ) : (
                <div className="space-y-2">
                  {selectedProducts.map((product) => {
                    const price = product.discountPrice > 0 ? product.discountPrice : product.price;
                    return (
                      <div key={product._id} className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-medium">{product.name}</span>
                        <span className="shrink-0 font-semibold">₹{price}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <label className="mt-4 block">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#402820]">
                <HiOutlinePencilSquare size={15} className="text-[#8e1b32]" />
                Gift message for checkout (optional)
              </span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={300}
                rows={2}
                placeholder="Write a warm note to attach at checkout…"
                className="mt-1.5 w-full resize-none rounded-xl border border-[#402820]/[0.15] bg-white px-3 py-2 text-sm outline-none focus:border-[#8e1b32]/[0.5] focus:ring-2 focus:ring-[#8e1b32]/[0.15]"
              />
            </label>

            <div className="mt-4 flex items-end justify-between border-t border-[#402820]/[0.1] pt-4">
              <div>
                <p className="text-xs text-[#402820]/[0.55]">Selection subtotal</p>
                <p className="mt-0.5 text-2xl font-semibold">₹{bundleTotal.toFixed(0)}</p>
              </div>
              <p className="text-right text-[11px] text-[#166534]">
                {freeShippingThreshold <= 0
                  ? 'Free pan-India shipping'
                  : bundleTotal > 0 && remainingForFreeShipping === 0
                    ? 'Qualifies for free shipping'
                    : `Free shipping over ₹${freeShippingThreshold}`}
              </p>
            </div>

            <button
              type="button"
              disabled={selectedProducts.length < 2 || isAdding}
              onClick={addSelectionToBag}
              className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#8e1b32] to-[#12372a] px-5 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAdding
                ? 'Adding gifts…'
                : selectedProducts.length < 2
                  ? 'Select at least 2 gifts'
                  : `Add ${selectedProducts.length} gifts to bag`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WinterHamperBuilder;
