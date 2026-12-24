import { HiOutlineTrash, HiOutlineMinus, HiOutlinePlus } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';
import CustomizationValue from '../common/CustomizationValue.jsx';

const CartItem = ({ item, compact = false, note = '', onNoteChange }) => {
  const { updateItem, removeItem } = useCart();
  if (!item?.product) return null;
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
    <div className={`flex gap-4 py-5 sm:gap-5 ${compact ? 'py-4' : 'border-b border-[#402820]/[0.1] last:border-0'}`}>
      <img
        src={product.images?.[0]?.url}
        alt={product.name}
        className={`shrink-0 border border-[#402820]/[0.1] bg-[#f1e7da] object-cover ${
          compact ? 'h-16 w-14' : 'h-20 w-16 sm:h-28 sm:w-24'
        }`}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between sm:gap-5">
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <div>
            <p className="line-clamp-2 font-display text-[15px] font-medium leading-snug tracking-[-0.005em] text-[#2a1d17] sm:text-[16px]">
              {product.name}
            </p>
            {variantLabel && (
              <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[#402820]/[0.45]">{variantLabel}</p>
            )}
            <p className="mt-1 text-[11.5px] text-[#402820]/[0.55]">₹{unitPrice.toFixed(2)} each</p>
          </div>

          {customizations?.length > 0 && (
            <div className="space-y-2 border-l-2 border-[#c9a35a]/[0.5] bg-[#fbf5ea] px-3 py-2.5">
              {customizations.map((customization) => (
                <div key={customization.key} className="text-[11.5px] text-[#402820]/[0.65]">
                  <span className="font-semibold text-[#402820]/[0.8]">{customization.label}: </span>
                  <CustomizationValue customization={customization} thumbSize="h-10 w-10" />
                </div>
              ))}
            </div>
          )}

          {compact && onNoteChange && (
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#402820]/[0.55]">
                Personal note for this gift
              </span>
              <textarea
                value={note}
                onChange={(event) => onNoteChange(event.target.value)}
                maxLength={180}
                rows={2}
                placeholder="A few words from you…"
                className="input-field mt-1.5 resize-none text-xs"
              />
            </label>
          )}

          <div className="flex items-center gap-3">
            <div className="flex items-center border border-[#402820]/[0.18] bg-[#fffdf8]">
              <button
                type="button"
                onClick={() => updateItem(item._id, quantity - 1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center text-[#402820]/[0.7] transition-colors hover:bg-[#402820]/[0.05] disabled:opacity-30"
              >
                <HiOutlineMinus size={12} />
              </button>
              <span className="w-6 text-center text-[12.5px] font-medium tabular-nums text-[#2a1d17]">{quantity}</span>
              <button
                type="button"
                onClick={() => updateItem(item._id, quantity + 1)}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center text-[#402820]/[0.7] transition-colors hover:bg-[#402820]/[0.05]"
              >
                <HiOutlinePlus size={12} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item._id)}
              className="flex items-center gap-1 text-[11px] font-medium text-[#402820]/[0.45] transition-colors hover:text-[#8e1b32] sm:hidden"
              aria-label="Remove item"
            >
              <HiOutlineTrash size={13} />
              <span>Remove</span>
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-start justify-between gap-2 sm:flex-col sm:items-end sm:gap-3">
          <p className="font-display text-[15px] font-semibold tabular-nums text-[#2a1d17]">
            ₹{lineTotal.toFixed(2)}
          </p>
          <button
            type="button"
            onClick={() => removeItem(item._id)}
            className="hidden text-[#402820]/[0.35] transition-colors hover:text-[#8e1b32] sm:block"
            aria-label="Remove item"
          >
            <HiOutlineTrash size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
