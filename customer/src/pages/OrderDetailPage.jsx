import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getOrderByIdApi, downloadInvoiceApi } from '../api/orderApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useMarketing } from '../context/MarketingContext.jsx';
import Loader from '../components/common/Loader.jsx';
import { HiOutlineCheckCircle, HiOutlineClock, HiOutlineDocumentText, HiOutlineTruck, HiOutlineCube, HiOutlineHome, HiOutlineArrowPath, HiOutlineGift } from 'react-icons/hi2';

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
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-charcoal">Order not available</h1>
        <p className="mt-2 text-sm text-charcoal/60">We could not load this order. It may belong to a different account.</p>
        <button
          type="button"
          onClick={() => navigate('/account/orders')}
          className="btn-primary mt-6"
        >
          Back to My Orders
        </button>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#fffaf4] via-white to-[#fff3f5] py-12">
      <div aria-hidden="true" className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#166534]/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-[#ec4899]/10 blur-3xl" />
      <div className="container-tgs relative">
      <div className="rounded-[2rem] bg-gradient-to-r from-[#12372a] via-[#166534] to-[#b21f36] p-6 text-white shadow-[0_25px_70px_-35px_rgba(18,55,42,.7)] sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <HiOutlineGift size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-100/80">Your special order</p>
            <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p className="mt-2 text-sm text-white/70">Status: {statusOptions.find((o) => o.value === order.orderStatus)?.label || order.orderStatus}</p>
          </div>
        </div>
      </div>

      {order.orderStatus === 'ndr' && (
        <div role="alert" className="mt-6 rounded-lg border border-amber-400 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-semibold text-base mb-1">⚠️ Delivery Attempt Failed (NDR)</p>
          <p className="mb-2">Our courier tried to deliver your order but couldn't complete it. This can happen if you were unavailable, the address was hard to find, or the courier couldn't reach you by phone.</p>
          <p className="mb-3 font-medium">Please contact us right away so we can arrange a re-delivery:</p>
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi The Gift Shelf, I need help with order #${order._id.slice(-8).toUpperCase()}`)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600 transition-colors"
          >
            💬 WhatsApp Us{commerce?.whatsappNumber ? ` — ${commerce.whatsappNumber}` : ''}
          </a>
        </div>
      )}

      <div className="mt-6 rounded-lg bg-primary-50 border border-primary-100 px-4 py-3">
        <p className="text-sm font-medium text-primary-600">🎉 Thank you for your order!</p>
      </div>

      <div className="mt-8 rounded-[1.75rem] border border-[#b21f36]/10 bg-white/95 p-6 shadow-[0_20px_60px_-35px_rgba(178,31,54,.45)] backdrop-blur">
        <h2 className="mb-6 font-display text-lg font-semibold text-charcoal">Order Tracking</h2>
        <div className="space-y-0">
          {trackingSteps.map((step, index) => {
            const isCompleted = index <= currentStep;
            const isCurrent = index === currentStep;
            const Icon = step.icon;
            
            return (
              <div key={index} className="flex items-start gap-4 pb-6 last:pb-0">
                <div className="relative flex shrink-0">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 ${
                    isCompleted ? 'bg-primary-600 text-white' : 'bg-charcoal/10 text-charcoal/40'
                  }`}>
                    <Icon size={20} />
                  </div>
                  {index < trackingSteps.length - 1 && (
                    <div className={`absolute left-5 top-10 h-12 w-0.5 -translate-x-1/2 transition-colors duration-300 ${
                      index < currentStep ? 'bg-primary-600' : 'bg-charcoal/10'
                    }`} />
                  )}
                </div>
                <div className="flex-1 pt-1">
                  <p className={`font-medium transition-colors duration-300 ${
                    isCompleted ? 'text-charcoal' : 'text-charcoal/40'
                  }`}>
                    {step.label}
                  </p>
                  {isCurrent && (
                    <p className="mt-1 text-sm text-primary-600">In Progress</p>
                  )}
                  {isCompleted && index < currentStep && (
                    <p className="mt-1 text-sm text-green-600">Completed</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="mb-4 font-display text-lg font-semibold text-charcoal">Items</h2>
          <div className="space-y-4">
            {order.orderItems.map((item, index) => (
              <div key={`${item.product || 'custom'}-${item.variantSku || ''}-${index}`} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover" />
                ) : (
                  <div aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-xs font-medium text-primary-700">
                    Custom
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-charcoal">{item.name}</p>
                  <p className="text-xs text-charcoal/50">Qty: {item.quantity}</p>
                  {item.isCustom && <p className="mt-1 text-xs text-primary-600">Custom item</p>}
                  {item.customizations && item.customizations.length > 0 && (
                    <p className="text-xs text-primary-600 mt-1">Personalised</p>
                  )}
                </div>
                <p className="text-sm font-semibold text-charcoal">₹{item.price}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={handleDownloadInvoice}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-charcoal/20 px-4 py-3 text-sm font-medium text-charcoal transition-colors duration-300 hover:border-primary-500 hover:text-primary-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Invoice
            </button>
            <button
              type="button"
              onClick={handleReorder}
              disabled={isReordering}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-charcoal/20 px-4 py-3 text-sm font-medium text-charcoal transition-colors duration-300 hover:border-primary-500 hover:text-primary-600 disabled:opacity-50"
            >
              <HiOutlineArrowPath size={18} />
              {isReordering ? 'Adding to cart…' : 'Reorder'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-charcoal">Shipping Address</h2>
          <p className="mt-3 text-sm text-charcoal/70">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 && <>, {order.shippingAddress.line2}</>}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country}
          </p>

          <div className="mt-6 border-t border-charcoal/10 pt-4 text-sm">
            {order.orderSource === 'manual' && order.cataloguePrice > order.itemsPrice ? (
              <>
                <div className="flex justify-between text-charcoal/70">
                  <span>Catalogue Price</span>
                  <span>₹{order.cataloguePrice}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Manual Price Discount</span>
                  <span>-₹{order.cataloguePrice - order.itemsPrice}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-charcoal/70">
                <span>Subtotal</span>
                <span>₹{order.itemsPrice}</span>
              </div>
            )}
            {order.discountPrice > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>-₹{order.discountPrice}</span>
              </div>
            )}
            <div className="flex justify-between text-charcoal/70">
              <span>Shipping</span>
              <span>{order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}</span>
            </div>
            {order.whatsappCharge > 0 && (
              <div className="flex justify-between text-charcoal/70">
                <span>WhatsApp Order Charge</span>
                <span>₹{order.whatsappCharge}</span>
              </div>
            )}
            <div className="mt-2 flex justify-between border-t border-charcoal/10 pt-2 font-semibold text-charcoal">
              <span>Total</span>
              <span>₹{order.totalPrice}</span>
            </div>
          </div>

          {(order.giftMessage || order.orderNotes) && (
            <div className="mt-6 border-t border-charcoal/10 pt-4 text-sm">
              {order.giftMessage && (
                <div className="mb-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/40">Gift Message</p>
                  <p className="mt-1 text-charcoal/70">{order.giftMessage}</p>
                </div>
              )}
              {order.orderNotes && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/40">Order Notes</p>
                  <p className="mt-1 text-charcoal/70">{order.orderNotes}</p>
                </div>
              )}
            </div>
          )}

          {(order.courier?.name || order.courier?.trackingId || order.courier?.trackingUrl) && (
            <div className="mt-6 border-t border-charcoal/10 pt-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/40">Shipment</p>
              <div className="mt-2 space-y-1 text-charcoal/70">
                {order.courier?.name && (
                  <p>
                    <span className="font-medium text-charcoal">Courier: </span>
                    {order.courier.name}
                  </p>
                )}
                {order.courier?.trackingId && (
                  <p>
                    <span className="font-medium text-charcoal">Tracking ID: </span>
                    {order.courier.trackingId}
                  </p>
                )}
              </div>
              {order.courier?.trackingUrl && (
                <a
                  href={order.courier.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary mt-4 inline-flex w-full items-center justify-center"
                >
                  Track Order
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 rounded-[1.75rem] border border-[#b21f36]/10 bg-white/95 p-6 shadow-[0_20px_60px_-35px_rgba(178,31,54,.45)] backdrop-blur">
        <h2 className="mb-4 font-display text-lg font-semibold text-charcoal">Need Help?</h2>
        <p className="text-sm text-charcoal/60 mb-4">
          If you have any questions about your order, please reach out to our support team.
        </p>
        <a
          href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi The Gift Shelf, I need support with order #${order._id.slice(-8).toUpperCase()}`)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border-2 border-charcoal/20 px-6 py-3 text-sm font-medium text-charcoal transition-colors duration-300 hover:border-primary-500 hover:text-primary-600"
        >
          Contact Support
        </a>
      </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;