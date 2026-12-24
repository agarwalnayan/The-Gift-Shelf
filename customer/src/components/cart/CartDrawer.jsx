import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlinePencilSquare, HiXMark, HiOutlineShoppingBag } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';
import { useMarketing } from '../../context/MarketingContext.jsx';
import CartItem from './CartItem.jsx';
import FreeShippingBar from './FreeShippingBar.jsx';
import CouponInput from './CouponInput.jsx';
import CrossSellProducts from './CrossSellProducts.jsx';
import Button from '../common/Button.jsx';
import { renderPromotionBenefit } from '../../utils/promotionRenderer.js';

const ORDER_NOTE_KEY = 'tgs_gift_order_note';

const CartDrawer = () => {
  const { cart, isDrawerOpen, closeDrawer, discount, promotionDiscount, appliedPromotion } = useCart();
  const { commerce } = useMarketing();
  const navigate = useNavigate();
  const items = cart.items || [];
  const [orderNote, setOrderNote] = useState('');

  useEffect(() => {
    setOrderNote(localStorage.getItem(ORDER_NOTE_KEY) || '');
  }, [isDrawerOpen]);

  const saveOrderNote = (value) => {
    setOrderNote(value);
    localStorage.setItem(ORDER_NOTE_KEY, value);
  };

  const subtotal = items.reduce((sum, item) => {
    const unitPrice = item.priceAtAddition + (item.customizationPrice || 0);
    return sum + unitPrice * item.quantity;
  }, 0);

  const totalDiscount = discount + promotionDiscount;
  const discountedSubtotal = Math.max(0, subtotal - totalDiscount);
  const shippingThreshold = commerce?.freeShippingThreshold ?? 999;
  const shippingCharge = commerce?.shippingCharge ?? 49;
  const hasFreeShipping = appliedPromotion?.freeShipping;
  const shipping = hasFreeShipping ? 0 : (discountedSubtotal >= shippingThreshold ? 0 : shippingCharge);
  const total = Number((discountedSubtotal + shipping).toFixed(2));

  const personalizedCount = items.filter((item) => item.customizations?.length > 0).length;
  const productIds = items.map((item) => item.product?._id).filter(Boolean);

  const getPromotionMessage = () => {
    if (!appliedPromotion) return null;
    const { type, buyMoreTiers } = appliedPromotion;

    if (type === 'buy_more_save_more' && buyMoreTiers?.length > 0) {
      const firstTier = buyMoreTiers[0];
      const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
      const buyQuantity = firstTier.buyQuantity;
      const saveValue =
        firstTier.discountUnit === 'percentage'
          ? `${firstTier.discountValue}%`
          : `₹${firstTier.discountValue}`;

      if (totalQuantity < buyQuantity) {
        const itemsNeeded = buyQuantity - totalQuantity;
        return `Add ${itemsNeeded} more item${itemsNeeded > 1 ? 's' : ''} to unlock ${saveValue} off.`;
      }
      return `${saveValue} discount unlocked.`;
    }

    const benefit = renderPromotionBenefit(appliedPromotion);
    return benefit ? `${benefit} applied.` : null;
  };

  const promotionMessage = getPromotionMessage();

  const goToCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  const goToCart = () => {
    closeDrawer();
    navigate('/cart');
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-[#1a110d]/[0.45] transition-opacity duration-300 ${
          isDrawerOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        className={`fixed right-0 top-0 z-50 flex h-[100dvh] w-full max-w-md transform flex-col overflow-x-hidden border-l border-[#402820]/[0.15] bg-[#fffdf8] shadow-[-24px_0_60px_-30px_rgba(42,29,23,0.5)] transition-transform duration-300 ease-out ${
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
      >
        <div className="flex items-center justify-between border-b border-[#402820]/[0.12] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#742029]">The Gift Shelf</p>
            <h2 className="mt-0.5 font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">
              Your bag {items.length > 0 && <span className="text-[#742029]">({items.length})</span>}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="flex h-9 w-9 items-center justify-center border border-[#402820]/[0.15] text-[#402820]/[0.65] transition-colors hover:border-[#742029] hover:text-[#742029]"
            aria-label="Close bag"
          >
            <HiXMark size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#c9a35a]/[0.4] bg-[#fbf5ea] text-[#742029]">
              <HiOutlineShoppingBag size={26} strokeWidth={1.4} />
            </div>
            <div>
              <p className="font-display text-xl font-medium text-[#2a1d17]">Your bag is empty</p>
              <p className="mt-1 text-sm text-[#402820]/[0.6]">Explore the collection to find something thoughtful.</p>
            </div>
            <Button onClick={goToCart}>Continue shopping</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <FreeShippingBar subtotal={discountedSubtotal} />

              {personalizedCount > 0 && (
                <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#14552d]">
                  {personalizedCount} {personalizedCount === 1 ? 'item includes' : 'items include'} personalisation
                </p>
              )}

              <div className="mt-3 divide-y divide-[#402820]/[0.1]">
                {items.map((item) => (
                  <CartItem key={item._id} item={item} compact />
                ))}
              </div>

              <div className="mt-5 border-t border-[#402820]/[0.1] pt-5">
                <CouponInput couponCode={cart.couponCode} />
              </div>

              <div className="mt-6 border border-[#402820]/[0.12] bg-[#fbf7f1] p-4">
                <label htmlFor="cart-drawer-gift-note" className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#402820]/[0.75]">
                  <HiOutlinePencilSquare size={15} className="text-[#742029]" />
                  Gift message (optional)
                </label>
                <p className="mt-1 text-[11px] text-[#402820]/[0.55]">Included with your order at checkout.</p>
                <textarea
                  id="cart-drawer-gift-note"
                  value={orderNote}
                  onChange={(event) => saveOrderNote(event.target.value)}
                  maxLength={300}
                  rows={2}
                  placeholder="Write a message for the recipient…"
                  className="input-field mt-2.5 resize-none text-[13px]"
                />
              </div>

              <div className="mt-6 border-t border-[#402820]/[0.1] pt-5">
                <CrossSellProducts excludeProductIds={productIds} limit={2} compact />
              </div>
            </div>

            <div className="border-t border-[#402820]/[0.12] bg-[#fffdf8] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
              <div className="space-y-1.5 text-[13px]">
                <div className="flex justify-between text-[#402820]/[0.7]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">₹{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#166534]">
                    <span>Coupon discount</span>
                    <span className="tabular-nums">-₹{discount.toFixed(2)}</span>
                  </div>
                )}
                {promotionDiscount > 0 && appliedPromotion && (
                  <div className="flex justify-between text-[#166534]">
                    <span>Offer discount</span>
                    <span className="tabular-nums">-₹{promotionDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#402820]/[0.7]">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#402820]/[0.1] pt-2 text-[#2a1d17]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Total</span>
                  <span className="font-display text-[22px] font-semibold tabular-nums">₹{total.toFixed(2)}</span>
                </div>
              </div>

              {promotionMessage && (
                <div className="mt-3 border border-[#c9a35a]/[0.35] bg-[#fbf5ea] px-3 py-2 text-[11.5px] font-medium text-[#402820]">
                  {promotionMessage}
                </div>
              )}

              <Button onClick={goToCheckout} className="mt-4 w-full">
                Proceed to checkout
              </Button>
              <button
                type="button"
                onClick={goToCart}
                className="mt-2.5 w-full py-1 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#402820]/[0.55] transition-colors hover:text-[#742029]"
              >
                View full bag
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
