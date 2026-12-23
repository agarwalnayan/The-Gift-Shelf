import { HiOutlineTrash, HiOutlineMinus, HiOutlinePlus } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';
import CustomizationValue from '../common/CustomizationValue.jsx';

const CartItem = ({ item, compact = false, note = '', onNoteChange }) => {
  const { updateItem, removeItem } = useCart();
  const { product, quantity, customizations, variantSku } = item;
  const unitPrice = item.priceAtAddition + (item.customizationPrice || 0);
  const lineTotal = unitPrice * quantity;
  const selectedVariant = variantSku
    ? product.variants?.find((variant) => variant.sku === variantSku)
    : null;
  const variantLabel = selectedVariant?.attributes
    ?.map((attribute) => attribute.value)
    .join(' · ');

  return (
    <div className={`flex gap-4 py-5 first:pt-2 sm:gap-5 md:gap-6 ${compact ? 'py-4' : 'border-b border-[#402820]/10'}`}>
      <img
        src={product.images?.[0]?.url}
        alt={product.name}
        className={`shrink-0 rounded-2xl border border-[#402820]/5 bg-[#f7f1e8] object-cover ${compact ? 'h-14 w-14' : 'h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24'}`}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between sm:gap-5 md:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3 md:gap-4">
          {/* Product block */}
          <div>
            <p className="line-clamp-2 text-sm font-medium text-[#2a1d17] sm:text-base">{product.name}</p>
            {variantLabel && <p className="mt-1 text-xs text-[#402820]/50">{variantLabel}</p>}
            <p className="mt-1 text-xs text-[#402820]/55">₹{unitPrice.toFixed(2)} each</p>
          </div>

          {/* Customization block */}
          {customizations?.length > 0 && (
            <div className="space-y-2 rounded-2xl border border-[#c9a35a]/20 bg-[#faf5ec] p-3 sm:p-4">
              {customizations.map((customization) => (
                <div key={customization.key} className="text-xs text-[#402820]/65">
                  <span className="font-semibold text-[#402820]/80">{customization.label}: </span>
                  <CustomizationValue customization={customization} thumbSize="h-10 w-10 sm:h-12 sm:w-12" />
                </div>
              ))}
            </div>
          )}

          {compact && onNoteChange && (
            <label className="block">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#402820]/55">Personal note for this gift</span>
              <textarea
                value={note}
                onChange={(event) => onNoteChange(event.target.value)}
                maxLength={180}
                rows={2}
                placeholder="A few words from you…"
                className="mt-1.5 w-full resize-none rounded-xl border border-[#402820]/15 bg-[#fffaf4] px-3 py-2 text-xs text-[#2a1d17] outline-none transition-colors focus:border-[#c9a35a] focus:ring-4 focus:ring-[#c9a35a]/15"
              />
            </label>
          )}

          {/* Quantity block */}
          <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
            <div className="flex items-center gap-2 rounded-full border border-[#402820]/15 bg-white px-2 py-1 sm:gap-3">
              <button
                type="button"
                onClick={() => updateItem(item._id, quantity - 1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-5 w-5 items-center justify-center rounded-full text-[#402820]/70 transition-colors hover:bg-[#402820]/5 disabled:opacity-30 sm:h-6 sm:w-6"
              >
                <HiOutlineMinus size={12} />
              </button>
              <span className="w-5 text-center text-sm font-medium tabular-nums text-[#2a1d17]">{quantity}</span>
              <button
                type="button"
                onClick={() => updateItem(item._id, quantity + 1)}
                aria-label="Increase quantity"
                className="flex h-5 w-5 items-center justify-center rounded-full text-[#402820]/70 transition-colors hover:bg-[#402820]/5 sm:h-6 sm:w-6"
              >
                <HiOutlinePlus size={12} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item._id)}
              className="flex items-center gap-1 text-xs font-medium text-[#402820]/40 transition-colors hover:text-[#8e1b32] sm:hidden"
              aria-label="Remove item"
            >
              <HiOutlineTrash size={14} />
              <span>Remove</span>
            </button>
          </div>
        </div>

        {/* Price block */}
        <div className="flex shrink-0 items-start justify-between gap-2 sm:flex-col sm:items-end sm:justify-start sm:gap-3 md:gap-4">
          <p className="text-sm font-semibold tabular-nums text-[#2a1d17] sm:text-base">₹{lineTotal.toFixed(2)}</p>
          <button
            type="button"
            onClick={() => removeItem(item._id)}
            className="hidden text-[#402820]/35 transition-colors hover:text-[#8e1b32] sm:block"
            aria-label="Remove item"
          >
            <HiOutlineTrash size={19} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
