import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getOrderByIdApi, downloadInvoiceApi } from '../api/orderApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useMarketing } from '../context/MarketingContext.jsx';
import Loader from '../components/common/Loader.jsx';
import { HiOutlineCheckCircle, HiOutlineClock, HiOutlineDocumentText, HiOutlineTruck, HiOutlineCube, HiOutlineHome, HiOutlineArrowPath, HiOutlineGift, HiOutlineArrowLeft, HiOutlineArrowDownTray } from 'react-icons/hi2';

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { commerce } = useMarketing();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReordering, setIsReordering] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    getOrderByIdApi(id)
      .then(({ data }) => {
        if (!cancelled) setOrder(data.data.order);
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error.response?.data?.message || 'Could not load this order');
          setOrder(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'packed', label: 'Packed' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'out_for_delivery', label: 'Out For Delivery' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'ndr', label: 'Delivery Attempted' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'returned', label: 'Returned' },
  ];

  const getTrackingStatus = (orderStatus) => {
    const statusMap = {
      'pending': 0,
      'confirmed': 1,
      'preparing': 2,
      'packed': 3,
      'shipped': 4,
      'out_for_delivery': 5,
      'delivered': 6,
      'ndr': -1,
      'cancelled': -1,
      'returned': -1,
    };
    return statusMap[orderStatus] !== undefined ? statusMap[orderStatus] : 0;
  };

  const trackingSteps = [
    { icon: HiOutlineDocumentText, label: 'Order Placed' },
    { icon: HiOutlineCheckCircle, label: 'Confirmed' },
    { icon: HiOutlineClock, label: 'Processing' },
    { icon: HiOutlineCube, label: 'Packed' },
    { icon: HiOutlineTruck, label: 'Shipped' },
    { icon: HiOutlineHome, label: 'Out For Delivery' },
    { icon: HiOutlineCheckCircle, label: 'Delivered' }
  ];

  const handleDownloadInvoice = async () => {
    try {
      const response = await downloadInvoiceApi(id);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `TGS-Invoice-${order._id.slice(-8).toUpperCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to download invoice');
    }
  };

  const handleReorder = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/account/orders/${id}` } } });
      return;
    }

    setIsReordering(true);
    try {
      let skippedCustomItems = 0;
      for (const item of order.orderItems) {
        const product = item.product;
        if (!product) {
          skippedCustomItems += 1;
          continue;
        }

        await addItem(product._id, item.quantity, {
          variantSku: item.variantSku || null,
          customizations: item.customizations || [],
          product: {
            _id: product._id,
            name: product.name,
            images: product.images || [],
            finalPrice: product.discountPrice > 0 ? product.discountPrice : product.price,
            price: product.price,
          },
        });
      }
      toast.success(skippedCustomItems
        ? `Website products added to cart; ${skippedCustomItems} custom item(s) must be reordered manually`
        : 'All items added to cart');
      navigate('/cart');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reorder items');
    } finally {
      setIsReordering(false);
    }
  };

  const currentStep = getTrackingStatus(order?.orderStatus);
  const waNumber = String(commerce?.whatsappNumber || '917872030408').replace(/\D/g, '');

  if (isLoading) return <Loader fullScreen />;
  if (!order) {
    return (
      <div className="container-tgs page-shell">
        <div className="surface-card mx-auto max-w-lg p-8 text-center">
          <h1 className="font-display text-[26px] font-medium tracking-[-0.02em] text-[#2a1d17]">Order not available</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#402820]/[0.6]">We could not load this order. It may belong to a different account.</p>
          <button
            type="button"
            onClick={() => navigate('/account/orders')}
            className="btn-primary mt-6"
          >
            Back to my orders
          </button>
        </div>
      </div>
    );
  }

  const orderNumber = order._id.slice(-8).toUpperCase();
  const statusLabel = statusOptions.find((o) => o.value === order.orderStatus)?.label || order.orderStatus;

  return (
    <div className="container-tgs page-shell">
      <button
        type="button"
        onClick={() => navigate('/account/orders')}
        className="mb-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.55] transition-colors hover:text-[#742029]"
      >
        <HiOutlineArrowLeft size={14} />
        All orders
      </button>

      <header className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-[#402820]/[0.12] pb-7">
        <div>
          <p className="page-eyebrow">Order #{orderNumber}</p>
          <h1 className="page-title">
            Your <em className="font-normal italic text-[#742029]">order.</em>
          </h1>
          <p className="mt-3 text-[12.5px] text-[#402820]/[0.55]">
            Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 border border-[#c9a35a]/[0.45] bg-[#fbf5ea] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a5a1c]">
          <HiOutlineGift size={15} />
          {statusLabel}
        </span>
      </header>

      {order.orderStatus === 'ndr' && (
        <div role="alert" className="mb-6 border border-[#c9a35a]/[0.55] bg-[#fbf5ea] px-5 py-4 text-sm leading-relaxed text-[#6b4a1c]">
          <p className="font-display text-[18px] font-medium text-[#6b4a1c]">Delivery attempt failed</p>
          <p className="mt-1">Our courier tried to deliver your order but couldn&rsquo;t complete it. This can happen if you were unavailable, the address was hard to find, or the courier couldn&rsquo;t reach you by phone.</p>
          <p className="mt-2">Please contact us right away so we can arrange a re-delivery:</p>
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi The Gift Shelf, I need help with order #${orderNumber}`)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-3"
          >
            WhatsApp us{commerce?.whatsappNumber ? ` — ${commerce.whatsappNumber}` : ''}
          </a>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-8">
          <section className="surface-card p-6 sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-[#402820]/[0.1] pb-4">
              <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
              <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Order tracking</h2>
            </div>
            <ol className="space-y-0">
              {trackingSteps.map((step, index) => {
                const isCompleted = currentStep >= 0 && index <= currentStep;
                const isCurrent = index === currentStep;
                const Icon = step.icon;

                return (
                  <li key={step.label} className="relative flex items-start gap-4 pb-6 last:pb-0">
                    {index < trackingSteps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px ${index < currentStep ? 'bg-[#12372a]/[0.45]' : 'bg-[#402820]/[0.12]'}`}
                      />
                    )}
                    <span
                      className={`relative flex h-10 w-10 shrink-0 items-center justify-center border transition-colors ${
                        isCompleted
                          ? 'border-[#12372a] bg-[#12372a] text-[#fffaf4]'
                          : 'border-[#402820]/[0.15] bg-[#fffdf8] text-[#402820]/[0.35]'
                      }`}
                    >
                      <Icon size={17} />
                    </span>
                    <div className="flex-1 pt-1.5">
                      <p className={`text-[13.5px] font-medium ${isCompleted ? 'text-[#2a1d17]' : 'text-[#402820]/[0.4]'}`}>
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="mt-0.5 text-[11.5px] text-[#742029]">In progress</p>
                      )}
                      {isCompleted && index < currentStep && (
                        <p className="mt-0.5 text-[11.5px] text-[#166534]">Completed</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">
                Items <span className="text-[#402820]/[0.35]">({order.orderItems.length})</span>
              </h2>
            </div>
            <div className="border-t border-[#402820]/[0.12]">
              {order.orderItems.map((item, index) => (
                <div
                  key={`${item.product || 'custom'}-${item.variantSku || ''}-${index}`}
                  className="flex items-center gap-4 border-b border-[#402820]/[0.12] py-4"
                >
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-16 w-14 shrink-0 border border-[#402820]/[0.1] bg-[#f1e7da] object-cover" />
                  ) : (
                    <div aria-hidden="true" className="flex h-16 w-14 shrink-0 items-center justify-center border border-[#402820]/[0.1] bg-[#fbf5ea] text-[10px] uppercase tracking-[0.12em] text-[#742029]">
                      Custom
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[16px] font-medium leading-snug tracking-[-0.005em] text-[#2a1d17]">{item.name}</p>
                    <p className="mt-0.5 text-[11.5px] text-[#402820]/[0.55]">Qty: {item.quantity}</p>
                    {item.isCustom && <p className="mt-0.5 text-[11px] text-[#742029]">Custom item</p>}
                    {item.customizations && item.customizations.length > 0 && (
                      <p className="mt-0.5 text-[11px] text-[#12372a]">Personalised</p>
                    )}
                  </div>
                  <p className="shrink-0 font-display text-[16px] font-medium tabular-nums text-[#2a1d17]">₹{item.price}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadInvoice}
                className="btn-secondary flex-1"
              >
                <HiOutlineArrowDownTray size={16} />
                Download invoice
              </button>
              <button
                type="button"
                onClick={handleReorder}
                disabled={isReordering}
                className="btn-secondary flex-1 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <HiOutlineArrowPath size={16} />
                {isReordering ? 'Adding to bag…' : 'Reorder'}
              </button>
            </div>
          </section>

          <section className="surface-card p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">Need help with this order?</h2>
                <p className="mt-1 text-[13px] text-[#402820]/[0.6]">Our studio team is here to help with any question about your parcel.</p>
              </div>
              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi The Gift Shelf, I need support with order #${orderNumber}`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary shrink-0"
              >
                Contact support
              </a>
            </div>
          </section>
        </div>

        <aside className="surface-card p-6 lg:sticky lg:top-28">
          <div className="border-b border-[#402820]/[0.1] pb-4">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#b78a3c]">Delivering to</p>
            <p className="mt-2 text-[13.5px] font-semibold text-[#2a1d17]">{order.shippingAddress.fullName}</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#402820]/[0.65]">
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 && <>, {order.shippingAddress.line2}</>}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
          </div>

          <div className="mt-4 space-y-2.5 text-[12.5px]">
            {order.orderSource === 'manual' && order.cataloguePrice > order.itemsPrice ? (
              <>
                <div className="flex justify-between text-[#402820]/[0.65]">
                  <span>Catalogue price</span>
                  <span className="tabular-nums">₹{order.cataloguePrice}</span>
                </div>
                <div className="flex justify-between text-[#166534]">
                  <span>Manual price discount</span>
                  <span className="tabular-nums">-₹{order.cataloguePrice - order.itemsPrice}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-[#402820]/[0.65]">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{order.itemsPrice}</span>
              </div>
            )}
            {order.discountPrice > 0 && (
              <div className="flex justify-between text-[#166534]">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="tabular-nums">-₹{order.discountPrice}</span>
              </div>
            )}
            <div className="flex justify-between text-[#402820]/[0.65]">
              <span>Shipping</span>
              <span className={order.shippingPrice === 0 ? 'font-medium text-[#166534]' : 'tabular-nums'}>
                {order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}
              </span>
            </div>
            {order.whatsappCharge > 0 && (
              <div className="flex justify-between text-[#402820]/[0.65]">
                <span>WhatsApp order charge</span>
                <span className="tabular-nums">₹{order.whatsappCharge}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-[#402820]/[0.1] pt-3 text-[#2a1d17]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Total</span>
              <span className="font-display text-[24px] font-semibold tabular-nums">₹{order.totalPrice}</span>
            </div>
          </div>

          {(order.giftMessage || order.orderNotes) && (
            <div className="mt-5 space-y-3 border-t border-[#402820]/[0.1] pt-4 text-[12.5px]">
              {order.giftMessage && (
                <div>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#b78a3c]">Gift message</p>
                  <p className="mt-1 leading-relaxed text-[#402820]/[0.75]">{order.giftMessage}</p>
                </div>
              )}
              {order.orderNotes && (
                <div>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#b78a3c]">Order notes</p>
                  <p className="mt-1 leading-relaxed text-[#402820]/[0.75]">{order.orderNotes}</p>
                </div>
              )}
            </div>
          )}

          {(order.courier?.name || order.courier?.trackingId || order.courier?.trackingUrl) && (
            <div className="mt-5 border-t border-[#402820]/[0.1] pt-4 text-[12.5px]">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#b78a3c]">Shipment</p>
              <div className="mt-2 space-y-1 text-[#402820]/[0.7]">
                {order.courier?.name && (
                  <p><span className="font-semibold text-[#2a1d17]">Courier: </span>{order.courier.name}</p>
                )}
                {order.courier?.trackingId && (
                  <p><span className="font-semibold text-[#2a1d17]">Tracking ID: </span>{order.courier.trackingId}</p>
                )}
              </div>
              {order.courier?.trackingUrl && (
                <a
                  href={order.courier.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary mt-4 w-full"
                >
                  Track order
                </a>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default OrderDetailPage;
