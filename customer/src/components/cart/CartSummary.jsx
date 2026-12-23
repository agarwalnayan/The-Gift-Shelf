import { HiOutlineShieldCheck } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';
import { useMarketing } from '../../context/MarketingContext.jsx';
import FreeShippingBar from './FreeShippingBar.jsx';
import CouponInput from './CouponInput.jsx';
import { renderPromotionBenefit } from '../../utils/promotionRenderer.js';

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

  // Check if free shipping promotion applies
  const hasFreeShipping = appliedPromotion?.freeShipping;
  const shipping = hasFreeShipping ? 0 : (discountedSubtotal >= shippingThreshold ? 0 : shippingCharge);
  const total = Number((discountedSubtotal + shipping).toFixed(2));

  return (
    <div
      className={`rounded-[2rem] border border-[#402820]/10 bg-white/95 p-6 shadow-[0_30px_70px_-45px_rgba(42,29,23,0.5)] backdrop-blur ${
        sticky ? 'sm:sticky sm:top-28' : ''
      }`}
    >
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
        <h3 className="font-display text-xl font-semibold text-[#2a1d17]">Order Summary</h3>
      </div>

      <div className="mt-5">
        <FreeShippingBar subtotal={discountedSubtotal} />
      </div>

      {showCoupon && (
        <div className="mt-5">
          <CouponInput couponCode={cart.couponCode} />
        </div>
      )}

      <div className="mt-5 space-y-3 border-t border-[#402820]/10 pt-5 text-sm">
        <div className="flex justify-between text-[#402820]/65">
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
        <div className="flex justify-between text-[#402820]/65">
          <span>Shipping</span>
          <span className={shipping === 0 ? 'font-medium text-[#166534]' : undefined}>
            {shipping === 0 ? 'Free' : `₹${shipping}`}
          </span>
        </div>
        <div className="flex items-baseline justify-between border-t border-[#402820]/10 pt-4 text-base font-semibold text-[#2a1d17]">
          <span>Total</span>
          <span className="font-display text-2xl tabular-nums">₹{total}</span>
        </div>
      </div>

      {onCheckout && (
        <button onClick={onCheckout} disabled={isLoading || items.length === 0} className="btn-primary mt-6 w-full py-3.5">
          {isLoading ? 'Processing…' : 'Proceed to Checkout'}
        </button>
      )}

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#402820]/45">
        <HiOutlineShieldCheck size={15} />
        Secure checkout · Razorpay &amp; WhatsApp
      </p>
    </div>
  );
};

export default CartSummary;
