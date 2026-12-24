import { useEffect } from 'react';
import { HiOutlineXMark, HiOutlineShieldCheck, HiOutlineTruck } from 'react-icons/hi2';
import CustomizationValue from '../common/CustomizationValue.jsx';

const sectionLabelClass = 'mb-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#b78a3c]';

const OrderReviewModal = ({
  isOpen,
  onClose,
  onConfirm,
  addresses,
  selectedAddressId,
  items,
  paymentMethod,
  giftMessage,
  orderNotes,
  shipping = 0,
  discount = 0,
  promotionDiscount = 0,
  total,
  isPlacingOrder,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !isPlacingOrder) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isPlacingOrder, onClose]);

  if (!isOpen) return null;

  const address = addresses.find((a) => a._id === selectedAddressId);
  const itemsPrice = items.reduce((sum, item) => sum + (item.priceAtAddition + (item.customizationPrice || 0)) * item.quantity, 0);
  const totalDiscount = Math.max(0, (discount || 0) + (promotionDiscount || 0));
  const shippingValue = typeof shipping === 'number' && Number.isFinite(shipping) ? shipping : 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1a110d]/[0.55] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-review-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-[#402820]/[0.15] bg-[#fffdf8] shadow-[0_45px_100px_-40px_rgba(0,0,0,0.65)]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#402820]/[0.1] bg-[#fffdf8] px-6 py-5">
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#742029]">Final check</p>
            <h3 id="order-review-title" className="mt-0.5 font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">
              Review your order
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPlacingOrder}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#402820]/[0.15] text-[#402820]/[0.5] transition-colors hover:border-[#742029] hover:text-[#742029] disabled:opacity-50"
            aria-label="Close"
          >
            <HiOutlineXMark size={18} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <section>
            <h4 className={sectionLabelClass}>Delivering to</h4>
            {address ? (
              <div className="border border-[#402820]/[0.12] bg-[#fbf7f1] p-4 text-[13px] leading-relaxed text-[#402820]/[0.75]">
                <p className="font-semibold text-[#2a1d17]">{address.fullName}</p>
                <p>{address.line1}</p>
                {address.line2 && <p>{address.line2}</p>}
                <p>{address.city}, {address.state} {address.postalCode}</p>
                <p>{address.country}</p>
                <p className="mt-1 text-[#402820]/[0.55]">{address.phone}</p>
              </div>
            ) : (
              <p className="text-sm text-[#8e1b32]">Please select a delivery address</p>
            )}
          </section>

          <section>
            <h4 className={sectionLabelClass}>Items</h4>
            <div className="space-y-2.5">
              {items.map((item) => (
                <div key={item._id} className="flex gap-3 border border-[#402820]/[0.12] bg-[#fbf7f1] p-3">
                  <img
                    src={item.product.images?.[0]?.url}
                    alt={item.product.name}
                    className="h-16 w-14 shrink-0 border border-[#402820]/[0.1] bg-[#f1e7da] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-[#2a1d17]">{item.product.name}</p>
                    {item.variantSku && (
                      <p className="mt-0.5 text-[11px] text-[#402820]/[0.5]">
                        {item.product.variants?.find((v) => v.sku === item.variantSku)?.attributes?.map((a) => a.value).join(' · ')}
                      </p>
                    )}
                    <p className="mt-0.5 text-[11px] text-[#402820]/[0.5]">Qty: {item.quantity}</p>
                    {item.customizations?.length > 0 && (
                      <div className="mt-1.5 space-y-1">
                        {item.customizations.map((c) => (
                          <div key={c.key} className="text-[11px] text-[#402820]/[0.6]">
                            <span className="font-medium text-[#402820]/[0.8]">{c.label}: </span>
                            <CustomizationValue customization={c} thumbSize="h-8 w-8" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="shrink-0 text-[13px] font-semibold tabular-nums text-[#2a1d17]">
                    ₹{((item.priceAtAddition + (item.customizationPrice || 0)) * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {(giftMessage || orderNotes) && (
            <section>
              <h4 className={sectionLabelClass}>Gift note &amp; order notes</h4>
              <div className="border border-[#c9a35a]/[0.3] bg-[#fbf5ea] p-4 text-[13px] leading-relaxed text-[#402820]/[0.75]">
                {giftMessage && (
                  <div className={orderNotes ? 'mb-2' : undefined}>
                    <span className="font-semibold text-[#402820]/[0.6]">Gift message: </span>
                    {giftMessage}
                  </div>
                )}
                {orderNotes && (
                  <div>
                    <span className="font-semibold text-[#402820]/[0.6]">Order notes: </span>
                    {orderNotes}
                  </div>
                )}
              </div>
            </section>
          )}

          <section>
            <h4 className={sectionLabelClass}>Payment</h4>
            <div className="flex items-center gap-2.5 border border-[#402820]/[0.12] bg-[#fbf7f1] p-4 text-[13px] text-[#402820]/[0.75]">
              {paymentMethod === 'razorpay' ? (
                <>
                  <HiOutlineShieldCheck size={17} className="shrink-0 text-[#166534]" />
                  <span>Pay online securely — Cards, UPI, Netbanking &amp; Wallets</span>
                </>
              ) : (
                <>
                  <HiOutlineTruck size={17} className="shrink-0 text-[#166534]" />
                  <span>Order via WhatsApp — Personal assistance via chat</span>
                </>
              )}
            </div>
          </section>

          <section>
            <h4 className={sectionLabelClass}>Total</h4>
            <div className="border border-[#c9a35a]/[0.35] bg-[#fbf5ea] p-4">
              <div className="flex justify-between text-[13px] text-[#402820]/[0.65]">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{itemsPrice.toFixed(2)}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="mt-2 flex justify-between text-[13px] text-[#166534]">
                  <span>Discount</span>
                  <span className="tabular-nums">-₹{totalDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="mt-2 flex justify-between text-[13px] text-[#402820]/[0.65]">
                <span>Shipping</span>
                <span className={shippingValue === 0 ? 'font-medium text-[#166534]' : undefined}>
                  {shippingValue === 0 ? 'Free' : `₹${shippingValue.toFixed(2)}`}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-[#402820]/[0.1] pt-3 text-[#2a1d17]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Total</span>
                <span className="font-display text-[24px] font-semibold tabular-nums">₹{Number(total).toFixed(2)}</span>
              </div>
              {shippingValue === 0 && (
                <p className="mt-1 text-[11px] text-[#166534]">You have free shipping</p>
              )}
            </div>
          </section>

          <div className="flex flex-col gap-3 pt-1">
            <button
              type="button"
              onClick={onConfirm}
              disabled={isPlacingOrder || !address}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPlacingOrder
                ? 'Processing…'
                : paymentMethod === 'razorpay'
                  ? `Confirm & Pay ₹${Number(total).toFixed(2)}`
                  : 'Send order on WhatsApp'}
            </button>
            <button
              onClick={onClose}
              disabled={isPlacingOrder}
              className="w-full py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.55] transition-colors hover:text-[#2a1d17] disabled:opacity-50"
            >
              Back to checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderReviewModal;
