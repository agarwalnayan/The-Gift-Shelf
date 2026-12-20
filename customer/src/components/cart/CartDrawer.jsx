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
        className={`fixed inset-0 z-50 bg-[#1a110d]/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          isDrawerOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        className={`fixed right-0 top-0 z-50 flex h-[100dvh] w-full max-w-md transform flex-col overflow-x-hidden bg-[#fffaf4] shadow-2xl transition-transform duration-300 ease-out ${
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
      >
        <div className="flex items-center justify-between border-b border-[#402820]/10 bg-gradient-to-r from-[#f2f7f3] via-[#fffaf4] to-[#faf6f0] px-5 py-4 sm:px-6">
          <h2 className="font-display text-lg font-semibold text-[#402820]">
            Your Bag {items.length > 0 && <span className="text-[#8e1b32]">({items.length})</span>}
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#402820]/65 transition-colors hover:bg-[#402820]/10 hover:text-[#402820]"
            aria-label="Close bag"
          >
            <HiXMark size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f5efe6] text-[#8e1b32]">
              <HiOutlineShoppingBag size={28} />
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-[#402820]">Your bag is empty</p>
              <p className="mt-1 text-sm text-[#402820]/60">Explore our collection to find a thoughtful gift.</p>
            </div>
            <Button onClick={goToCart}>Continue Shopping</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <FreeShippingBar subtotal={discountedSubtotal} />

              {personalizedCount > 0 && (
                <p className="mt-3 text-xs font-medium text-[#166534]">
                  {personalizedCount} {personalizedCount === 1 ? 'item includes' : 'items include'} personalization
                </p>
              )}

              <div className="mt-5 divide-y divide-[#402820]/10">
                {items.map((item) => (
                  <CartItem key={item._id} item={item} compact />
                ))}
              </div>

              <div className="mt-6 border-t border-[#402820]/10 pt-5">
                <CouponInput couponCode={cart.couponCode} />
              </div>

              {/* Order-level gift message — persisted to Order.giftMessage on checkout */}
              <div className="mt-6 rounded-2xl border border-[#402820]/10 bg-white p-4">
                <label htmlFor="cart-drawer-gift-note" className="flex items-center gap-2 text-sm font-semibold text-[#402820]">
                  <HiOutlinePencilSquare size={16} className="text-[#8e1b32]" />
                  Gift message (optional)
                </label>
                <p className="mt-0.5 text-xs text-[#402820]/55">Included with your order at checkout.</p>
                <textarea
                  id="cart-drawer-gift-note"
                  value={orderNote}
                  onChange={(event) => saveOrderNote(event.target.value)}
                  maxLength={300}
                  rows={2}
                  placeholder="Write a message for the recipient…"
                  className="mt-2.5 w-full resize-none rounded-xl border border-[#402820]/15 bg-[#faf6f0] px-3 py-2 text-sm text-[#402820] outline-none focus:border-[#8e1b32]/50 focus:ring-2 focus:ring-[#8e1b32]/15"
                />
              </div>

              <div className="mt-6 border-t border-[#402820]/10 pt-5">
                <CrossSellProducts excludeProductIds={productIds} limit={2} compact />
              </div>
            </div>

            <div className="border-t border-[#402820]/10 bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#402820]/70">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#166534]">
                    <span>Coupon Discount</span>
                    <span>-₹{discount.toFixed(2)}</span>
                  </div>
                )}
                {promotionDiscount > 0 && appliedPromotion && (
                  <div className="flex justify-between text-[#166534]">
                    <span>Offer Discount</span>
                    <span>-₹{promotionDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#402820]/70">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                </div>
                <div className="flex justify-between border-t border-[#402820]/10 pt-2 text-base font-semibold text-[#402820]">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              {promotionMessage && (
                <div className="mt-3 rounded-lg border border-[#b78a3c]/25 bg-[#fffaf0] px-3 py-2 text-xs font-medium text-[#402820]">
                  {promotionMessage}
                </div>
              )}

              <Button onClick={goToCheckout} className="mt-4 w-full py-3.5">
                Proceed to Checkout
              </Button>
              <button
                type="button"
                onClick={goToCart}
                className="mt-2.5 w-full py-1 text-center text-sm font-medium text-[#402820]/60 transition-colors hover:text-[#8e1b32]"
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
