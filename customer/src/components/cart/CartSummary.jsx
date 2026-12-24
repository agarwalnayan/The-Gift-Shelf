import { HiOutlineShieldCheck } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';
import { useMarketing } from '../../context/MarketingContext.jsx';
import FreeShippingBar from './FreeShippingBar.jsx';
import CouponInput from './CouponInput.jsx';

/**
 * Order summary used on the Cart page (and, via the `sticky` prop, pinned
 * alongside the page while scrolling). GST/tax has been removed entirely
 * per the store's pricing model — totals are subtotal, discount, shipping.
 */
const CartSummary = ({ items, onCheckout, isLoading, sticky = false, showCoupon = true }) => {
  const { cart, discount, promotionDiscount, appliedPromotion } = useCart();
  const { commerce } = useMarketing();

  const itemsPrice = items.reduce((sum, item) => {
    const unitPrice = item.priceAtAddition + (item.customizationPrice || 0);
    return sum + unitPrice * item.quantity;
  }, 0);

  const totalDiscount = discount + promotionDiscount;
  const discountedSubtotal = Math.max(0, itemsPrice - totalDiscount);
  const shippingThreshold = commerce?.freeShippingThreshold ?? 999;
  const shippingCharge = commerce?.shippingCharge ?? 49;

  const hasFreeShipping = appliedPromotion?.freeShipping;
  const shipping = hasFreeShipping ? 0 : (discountedSubtotal >= shippingThreshold ? 0 : shippingCharge);
  const total = Number((discountedSubtotal + shipping).toFixed(2));

  return (
    <div className={`surface-card p-5 sm:p-6 ${sticky ? 'sm:sticky sm:top-28' : ''}`}>
      <div className="flex items-center gap-3 border-b border-[#402820]/[0.1] pb-4">
        <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
        <h3 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Order summary</h3>
      </div>

      <div className="mt-5">
        <FreeShippingBar subtotal={discountedSubtotal} />
      </div>

      {showCoupon && (
        <div className="mt-5">
          <CouponInput couponCode={cart.couponCode} />
        </div>
      )}

      <div className="mt-5 space-y-3 border-t border-[#402820]/[0.1] pt-5 text-[13px]">
        <div className="flex justify-between text-[#402820]/[0.65]">
          <span>Subtotal</span>
          <span className="tabular-nums">₹{itemsPrice.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[#166534]">
            <span>Discount {cart.couponCode ? `(${cart.couponCode})` : ''}</span>
            <span className="tabular-nums">-₹{discount.toFixed(2)}</span>
          </div>
        )}
        {promotionDiscount > 0 && appliedPromotion && (
          <div className="flex justify-between text-[#166534]">
            <span>Promotion ({appliedPromotion.promotionName})</span>
            <span className="tabular-nums">-₹{promotionDiscount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-[#402820]/[0.65]">
          <span>Shipping</span>
          <span className={shipping === 0 ? 'font-medium text-[#166534]' : undefined}>
            {shipping === 0 ? 'Free' : `₹${shipping}`}
          </span>
        </div>
        <div className="flex items-baseline justify-between border-t border-[#402820]/[0.1] pt-4 text-[#2a1d17]">
          <span className="text-[12px] font-semibold uppercase tracking-[0.14em]">Total</span>
          <span className="font-display text-[26px] font-semibold tabular-nums">₹{total}</span>
        </div>
      </div>

      {onCheckout && (
        <button onClick={onCheckout} disabled={isLoading || items.length === 0} className="btn-primary mt-6 w-full">
          {isLoading ? 'Processing…' : 'Proceed to checkout'}
        </button>
      )}

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-[#402820]/[0.45]">
        <HiOutlineShieldCheck size={14} />
        Secure checkout · Razorpay &amp; WhatsApp
      </p>
    </div>
  );
};

export default CartSummary;
