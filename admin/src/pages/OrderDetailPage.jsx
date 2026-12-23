import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HiOutlineArrowLeft, HiOutlineTrash } from 'react-icons/hi2';
import {
  getOrderByIdApi,
  updateOrderStatusApi,
  updatePaymentStatusApi,
  updateOrderTrackingApi,
  deleteOrderApi,
  updateOrderVendorApi,
  recordOrderVendorPaymentApi,
  updateManualOrderDetailsApi,
} from '../api/orderApi.js';
import { getVendorsApi } from '../api/vendorApi.js';
import { getAccountingAccountsApi } from '../api/accountingApi.js';
import { getProductsApi } from '../api/productApi.js';
import ProductSearch from '../components/manual-order/ProductSearch.jsx';
import Loader from '../components/common/Loader.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out For Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'ndr', label: 'NDR (Delivery Failed)' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];
const paymentStatusOptions = ['pending', 'paid', 'failed'];
const indiaDate = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
};

const statusStyles = {
  'pending': 'bg-yellow-100 text-yellow-700',
  'confirmed': 'bg-blue-100 text-blue-700',
  'preparing': 'bg-indigo-100 text-indigo-700',
  'packed': 'bg-purple-100 text-purple-700',
  'shipped': 'bg-cyan-100 text-cyan-700',
  'out_for_delivery': 'bg-orange-100 text-orange-700',
  'delivered': 'bg-green-100 text-green-700',
  'ndr': 'bg-amber-100 text-amber-800',
  'cancelled': 'bg-red-100 text-red-700',
  'returned': 'bg-gray-100 text-gray-700',
};

const formatCustomizationValue = (customization) => {
  const { type, value } = customization;

  if (Array.isArray(value)) {
    if (type === 'multi_image_upload') {
      return value;
    }
    return value.join(', ');
  }

  if (type === 'image_upload') {
    return [value];
  }

  return String(value);
};

const CustomizationList = ({ customizations }) => {
  if (!customizations || customizations.length === 0) return null;

  return (
    <div className="mt-3 space-y-2 rounded-lg bg-surface p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Personalization</p>
      {customizations.map((customization) => {
        const formatted = formatCustomizationValue(customization);
        const isImageList = Array.isArray(formatted) && (customization.type === 'image_upload' || customization.type === 'multi_image_upload');

        return (
          <div key={customization.key} className="text-sm">
            <span className="font-medium text-ink">{customization.label}: </span>
            {isImageList ? (
              <div className="mt-1 flex flex-wrap gap-2">
                {formatted.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">
                    <img src={url} alt={customization.label} className="h-14 w-14 rounded-lg object-cover" />
                  </a>
                ))}
              </div>
            ) : (
              <span className="text-ink/70">{formatted}</span>
            )}
            {customization.additionalPrice > 0 && (
              <span className="ml-2 text-xs text-primary-600">(+₹{customization.additionalPrice})</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);
  const [isSavingTracking, setIsSavingTracking] = useState(false);
  const [isSavingVendor, setIsSavingVendor] = useState(false);
  const [isRecordingVendorPayment, setIsRecordingVendorPayment] = useState(false);
  const [isEditingOrder, setIsEditingOrder] = useState(false);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [courierName, setCourierName] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [vendors, setVendors] = useState([]);
  const [assetAccounts, setAssetAccounts] = useState([]);
  const [vendorId, setVendorId] = useState('');
  const [vendorCost, setVendorCost] = useState('');
  const [vendorPaymentDate, setVendorPaymentDate] = useState(indiaDate());
  const [vendorPaymentAccount, setVendorPaymentAccount] = useState('');
  const [availableProducts, setAvailableProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [orderEdit, setOrderEdit] = useState({ orderDate: '', agreedPrice: '', shippingPrice: '', orderItems: [] });

  // Update endpoints return the order without the user populated, so merge
  // updates over the loaded order and keep the customer details — otherwise
  // the header renders "Placed ... by (undefined)".
  const applyOrderUpdate = (next) => {
    setOrder((prev) => ({
      ...prev,
      ...next,
      user: next?.user && typeof next.user === 'object' ? next.user : prev?.user,
    }));
  };

  const loadOrder = () => {
    setIsLoading(true);
    return getOrderByIdApi(id)
      .then(({ data }) => {
        const fetched = data.data.order;
        setOrder(fetched);
        setCourierName(fetched.courier?.name || '');
        setTrackingId(fetched.courier?.trackingId || '');
        setTrackingUrl(fetched.courier?.trackingUrl || '');
        setInternalNotes(fetched.internalNotes || '');
        setVendorId(fetched.vendor?._id || '');
        setVendorCost(fetched.vendorCost > 0 ? String(fetched.vendorCost) : '');
        setVendorPaymentDate(fetched.vendorPaidAt ? indiaDate(new Date(fetched.vendorPaidAt)) : indiaDate());
        setVendorPaymentAccount(fetched.vendorPaymentAccount?._id || '');
      })
      .finally(() => setIsLoading(false));
  };

  const startEditingOrder = async () => {
    setOrderEdit({
      orderDate: indiaDate(new Date(order.createdAt)),
      agreedPrice: String(order.itemsPrice),
      shippingPrice: String(order.shippingPrice),
      orderItems: order.orderItems.map((item) => {
        const product = item.product && typeof item.product === 'object' ? item.product : null;
        const isCustom = Boolean(item.isCustom || !product);
        return {
          isCustom,
          product: product?._id || '',
          productDetails: product,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          variantSku: item.variantSku || '',
          customizations: item.customizations || [],
        };
      }),
    });
    setIsEditingOrder(true);
    if (availableProducts.length) return;
    setIsLoadingProducts(true);
    try {
      const { data } = await getProductsApi({ limit: 100 });
      setAvailableProducts(data.data.products || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load products for order editing');
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const addEditCatalogueProduct = (product) => {
    setOrderEdit((current) => ({
      ...current,
      orderItems: [...current.orderItems, {
        isCustom: false,
        product: product._id,
        productDetails: product,
        name: product.name,
        price: product.price,
        quantity: 1,
        variantSku: '',
        customizations: [],
      }],
    }));
  };

  const addEditCustomItem = () => {
    setOrderEdit((current) => ({
      ...current,
      orderItems: [...current.orderItems, {
        isCustom: true,
        product: '',
        productDetails: null,
        name: '',
        price: '',
        quantity: 1,
        variantSku: '',
        customizations: [],
      }],
    }));
  };

  const updateEditItem = (index, patch) => {
    setOrderEdit((current) => ({
      ...current,
      orderItems: current.orderItems.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
    }));
  };

  const removeEditItem = (index) => {
    setOrderEdit((current) => ({
      ...current,
      orderItems: current.orderItems.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const saveManualOrder = async (event) => {
    event.preventDefault();
    if (!orderEdit.orderItems.length) {
      toast.error('A manual order must contain at least one item');
      return;
    }
    setIsSavingOrder(true);
    try {
      const payload = {
        orderDate: orderEdit.orderDate,
        agreedPrice: Number(orderEdit.agreedPrice),
        shippingPrice: Number(orderEdit.shippingPrice),
        orderItems: orderEdit.orderItems.map((item) => item.isCustom
          ? {
            isCustom: true,
            name: item.name,
            price: Number(item.price),
            quantity: Number(item.quantity),
          }
          : {
            isCustom: false,
            product: item.product,
            variantSku: item.variantSku || null,
            quantity: Number(item.quantity),
            customizations: item.customizations,
          }),
      };
      const { data } = await updateManualOrderDetailsApi(order._id, payload);
      applyOrderUpdate(data.data.order);
      setIsEditingOrder(false);
      toast.success('Manual order details updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update manual order');
    } finally {
      setIsSavingOrder(false);
    }
  };

  useEffect(() => {
    loadOrder().catch((error) => toast.error(error.response?.data?.message || 'Could not load order'));
    getVendorsApi()
      .then(({ data }) => setVendors(data.data.vendors || []))
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load vendors'));
    getAccountingAccountsApi()
      .then(({ data }) => setAssetAccounts((data.data.accounts || []).filter((account) => account.type === 'asset' && account.isActive)))
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load payment accounts'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const isVendorDetailsSaved = Boolean(
    order &&
    vendorId === (order.vendor?._id || '') &&
    Number(vendorCost || 0) === Number(order.vendorCost || 0)
  );

  const handleSaveVendor = async (event) => {
    event.preventDefault();
    setIsSavingVendor(true);
    try {
      const { data } = await updateOrderVendorApi(order._id, {
        vendorId,
        vendorCost: vendorId ? Number(vendorCost) : 0,
      });
      applyOrderUpdate(data.data.order);
      toast.success('Vendor and order cost saved');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save order vendor');
    } finally {
      setIsSavingVendor(false);
    }
  };

  const handleRecordVendorPayment = async (event) => {
    event.preventDefault();
    setIsRecordingVendorPayment(true);
    try {
      const { data } = await recordOrderVendorPaymentApi(order._id, {
        entryDate: vendorPaymentDate,
        paymentAccount: vendorPaymentAccount,
      });
      applyOrderUpdate(data.data.order);
      toast.success('Vendor payment recorded in the Accounts expense ledger');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not record vendor payment');
    } finally {
      setIsRecordingVendorPayment(false);
    }
  };

  const handleStatusChange = async (orderStatus) => {
    setIsUpdatingStatus(true);
    try {
      const { data } = await updateOrderStatusApi(order._id, orderStatus);
      applyOrderUpdate(data.data.order);
      if (data.data?.emailSent === false) {
        toast.error('Status updated, but the notification email could not be sent');
      } else {
        toast.success('Order status updated');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update order status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handlePaymentStatusChange = async (paymentStatus) => {
    setIsUpdatingPayment(true);
    try {
      const { data } = await updatePaymentStatusApi(order._id, paymentStatus);
      applyOrderUpdate(data.data.order);
      if (data.data?.emailSent === false) {
        toast.error('Payment status updated, but the notification email could not be sent');
      } else {
        toast.success('Payment status updated');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update payment status');
    } finally {
      setIsUpdatingPayment(false);
    }
  };

  const handleSaveTracking = async () => {
    setIsSavingTracking(true);
    try {
      const { data } = await updateOrderTrackingApi(order._id, {
        courierName,
        trackingId,
        trackingUrl,
        internalNotes,
      });
      applyOrderUpdate(data.data.order);
      if (data.data?.emailSent === false) {
        toast.error('Tracking updated, but the notification email could not be sent');
      } else {
        toast.success('Tracking details saved');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save tracking details');
    } finally {
      setIsSavingTracking(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteOrderApi(order._id);
      toast.success('Order deleted');
      navigate('/orders');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete order');
      setIsDeleting(false);
    }
  };

  if (isLoading) return <Loader fullScreen />;
  if (!order) return null;
  const canEditManualOrder = order.orderSource === 'manual'
    && order.orderStatus !== 'cancelled'
    && order.paymentStatus !== 'refunded'
    && !(order.refundedAmount > 0);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex items-center justify-between">
        <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-ink">
          <HiOutlineArrowLeft size={16} />
          Back to Orders
        </Link>
        <div className="flex items-center gap-2">
          {order.orderSource === 'manual' && (
            <Button
              type="button"
              variant="secondary"
              disabled={!canEditManualOrder}
              onClick={() => {
                if (isEditingOrder) setIsEditingOrder(false);
                else startEditingOrder();
              }}
            >
              {isEditingOrder ? 'Cancel edit' : 'Edit order'}
            </Button>
          )}
          <button
            onClick={() => setIsDeleteConfirmOpen(true)}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <HiOutlineTrash size={16} />
            Delete Order
          </button>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="mt-1 text-sm text-ink/50">
            Placed {new Date(order.createdAt).toLocaleString()} by {order.user?.name} ({order.user?.email})
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[order.orderStatus] || statusStyles['pending']}`}>
          {statusOptions.find((o) => o.value === order.orderStatus)?.label || order.orderStatus}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="card space-y-4 p-0">
            {order.orderItems.map((item, index) => (
              <div key={index} className="border-b border-ink/5 p-4 last:border-b-0">
                <div className="flex items-center gap-4">
                  {item.image
                    ? <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />
                    : <div aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-[10px] font-medium text-primary-700">Custom</div>}
                  <div className="flex-1">
                    <p className="font-medium text-ink">{item.name}</p>
                    {item.variantSku && <p className="text-xs text-ink/40">Variant: {item.variantSku}</p>}
                    <p className="text-xs text-ink/50">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold text-ink">₹{item.price}</p>
                    {item.customizationPrice > 0 && <p className="text-xs text-primary-600">+₹{item.customizationPrice} personalization</p>}
                  </div>
                </div>
                <CustomizationList customizations={item.customizations} />
              </div>
            ))}
          </div>

          {isEditingOrder && (
            <form onSubmit={saveManualOrder} className="card space-y-5 border-primary-200">
              <div>
                <h2 className="font-semibold text-ink">Edit manual order</h2>
                <p className="mt-1 text-sm text-ink/55">
                  Update the date, line items, agreed selling price, and shipping. Inventory and the accounting ledger are adjusted when you save.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Order date"
                  type="date"
                  required
                  value={orderEdit.orderDate}
                  onChange={(event) => setOrderEdit((current) => ({ ...current, orderDate: event.target.value }))}
                />
                <Input
                  label="Agreed item total (₹)"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={orderEdit.agreedPrice}
                  onChange={(event) => setOrderEdit((current) => ({ ...current, agreedPrice: event.target.value }))}
                />
                <Input
                  label="Shipping (₹)"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={orderEdit.shippingPrice}
                  onChange={(event) => setOrderEdit((current) => ({ ...current, shippingPrice: event.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-sm font-semibold text-ink">Order items</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="min-w-[240px] flex-1">
                    <ProductSearch products={availableProducts} onProductSelect={addEditCatalogueProduct} isLoading={isLoadingProducts} />
                  </div>
                  <Button type="button" variant="secondary" onClick={addEditCustomItem}>Add custom item</Button>
                </div>
              </div>

              <div className="space-y-3">
                {orderEdit.orderItems.map((item, index) => (
                  <div key={`${item.product || 'custom'}-${index}`} className="rounded-xl border border-ink/10 p-4">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-ink">{item.isCustom ? 'Custom item' : item.productDetails?.name || item.name}</p>
                        <p className="text-xs text-ink/50">{item.isCustom ? 'Unlisted item; no inventory tracking' : `Catalogue price: ₹${item.productDetails?.price ?? item.price}`}</p>
                      </div>
                      <button type="button" onClick={() => removeEditItem(index)} className="text-sm font-medium text-red-600 hover:text-red-700">
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {item.isCustom ? (
                        <>
                          <Input label="Item name" required maxLength={120} value={item.name} onChange={(event) => updateEditItem(index, { name: event.target.value })} />
                          <Input label="Unit price (₹)" required type="number" min="0.01" step="0.01" value={item.price} onChange={(event) => updateEditItem(index, { price: event.target.value })} />
                        </>
                      ) : item.productDetails?.variants?.length > 0 ? (
                        <label className="block space-y-1.5 text-sm font-medium text-ink/80">
                          <span>Variant</span>
                          <select className="input-field" value={item.variantSku} onChange={(event) => updateEditItem(index, { variantSku: event.target.value })}>
                            <option value="">Base product</option>
                            {item.productDetails.variants.map((variant) => (
                              <option key={variant.sku} value={variant.sku} disabled={!variant.isActive && variant.sku !== item.variantSku}>
                                {variant.attributes?.map((attribute) => attribute.value).join(' / ') || variant.sku} · ₹{variant.price ?? item.productDetails.price}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : (
                        <p className="self-center text-sm text-ink/65">Website catalogue item</p>
                      )}
                      <Input
                        label="Quantity"
                        required
                        type="number"
                        min="1"
                        max="1000"
                        step="1"
                        value={item.quantity}
                        onChange={(event) => updateEditItem(index, { quantity: Math.max(1, Number(event.target.value) || 1) })}
                      />
                    </div>
                  </div>
                ))}
                {orderEdit.orderItems.length === 0 && <p className="rounded-xl bg-surface p-4 text-sm text-ink/55">Add at least one item to the order.</p>}
              </div>
              <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                Any existing coupon discount is retained. A saved edit creates audit entries in the Accounts ledger; order receipts already recorded are not changed.
              </p>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setIsEditingOrder(false)}>Cancel</Button>
                <Button type="submit" isLoading={isSavingOrder} disabled={orderEdit.orderItems.length === 0}>Save order changes</Button>
              </div>
            </form>
          )}

          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-ink">Fulfillment</h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Courier Name"
                value={courierName}
                onChange={(e) => setCourierName(e.target.value)}
                placeholder="e.g. Delhivery, BlueDart"
              />
              <Input
                label="Tracking ID"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="e.g. 1234567890"
              />
            </div>
            <Input
              label="Tracking URL"
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              placeholder="https://…"
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/80">Internal Notes</label>
              <textarea
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="Notes visible only to the team — not shown to the customer"
                className="input-field w-full"
              />
            </div>

            <Button onClick={handleSaveTracking} isLoading={isSavingTracking}>
              Save Fulfillment Details
            </Button>
          </div>

          <section className="card space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Vendor and purchase cost</h3>
              <p className="mt-1 text-xs text-ink/55">Vendor payments are posted automatically to Accounts expenses.</p>
            </div>
            <form onSubmit={handleSaveVendor} className="space-y-3">
              <label className="block space-y-1.5 text-sm font-medium text-ink/80">
                <span>Vendor</span>
                <select
                  className="input-field"
                  value={vendorId}
                  disabled={order.vendorPaymentStatus === 'paid'}
                  onChange={(event) => {
                    setVendorId(event.target.value);
                    if (!event.target.value) setVendorCost('');
                  }}
                >
                  <option value="">Select vendor</option>
                  {vendors.map((vendor) => (
                    <option key={vendor._id} value={vendor._id} disabled={!vendor.isActive && vendor._id !== vendorId}>
                      {vendor.name}{vendor.isActive ? '' : ' (inactive)'}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="Agreed vendor cost (₹)"
                type="number"
                min="0.01"
                step="0.01"
                required={Boolean(vendorId)}
                disabled={order.vendorPaymentStatus === 'paid'}
                value={vendorCost}
                onChange={(event) => setVendorCost(event.target.value)}
                placeholder="Enter purchase cost"
              />
              <Button
                type="submit"
                isLoading={isSavingVendor}
                disabled={order.vendorPaymentStatus === 'paid'}
              >
                Save vendor details
              </Button>
            </form>
            <div className="border-t border-ink/10 pt-4">
              <p className="text-sm">
                Vendor payment: <strong className={order.vendorPaymentStatus === 'paid' ? 'text-green-700' : 'text-amber-700'}>
                  {order.vendorPaymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                </strong>
              </p>
              {order.vendorPaymentStatus === 'paid' ? (
                <p className="mt-1 text-xs text-ink/55">
                  ₹{Number(order.vendorCost || 0).toFixed(2)} paid on {new Date(order.vendorPaidAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  {order.vendorPaymentAccount?.name ? ` from ${order.vendorPaymentAccount.name}` : ''}
                </p>
              ) : vendorId && isVendorDetailsSaved ? (
                <form onSubmit={handleRecordVendorPayment} className="mt-3 space-y-3">
                  <Input
                    label="Payment date"
                    type="date"
                    required
                    value={vendorPaymentDate}
                    onChange={(event) => setVendorPaymentDate(event.target.value)}
                  />
                  <label className="block space-y-1.5 text-sm font-medium text-ink/80">
                    <span>Paid from</span>
                    <select
                      required
                      className="input-field"
                      value={vendorPaymentAccount}
                      onChange={(event) => setVendorPaymentAccount(event.target.value)}
                    >
                      <option value="">Select cash or bank account</option>
                      {assetAccounts.map((account) => (
                        <option key={account._id} value={account._id}>{account.code} · {account.name}</option>
                      ))}
                    </select>
                  </label>
                  <Button
                    type="submit"
                    isLoading={isRecordingVendorPayment}
                    disabled={!Number(vendorCost)}
                  >
                    Record payment · ₹{Number(vendorCost || 0).toFixed(2)}
                  </Button>
                </form>
              ) : (
                <p className="mt-1 text-xs text-ink/55">
                  {vendorId ? 'Save the vendor and cost changes before recording payment.' : 'Assign a vendor and cost to record its payment.'}
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="card h-fit space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-ink">Order Status</h3>
            <select
              value={order.orderStatus}
              disabled={isUpdatingStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={`mt-2 w-full rounded-lg border-0 px-3 py-2 text-sm font-medium ${statusStyles[order.orderStatus] || statusStyles['pending']}`}
            >
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-ink/10 pt-4">
            <h3 className="text-sm font-semibold text-ink">Payment Status</h3>
            {['paid', 'refunded'].includes(order.paymentStatus) || order.isPaid ? (
              <p className="mt-2 rounded-lg bg-surface px-3 py-2 text-sm font-medium capitalize text-ink">
                {order.paymentStatus || 'paid'}
                <span className="ml-2 text-xs font-normal text-ink/50">
                  {(order.paymentStatus || 'paid') === 'paid' ? '· Record any refund from Accounts' : '· Refunded in Accounts ledger'}
                </span>
              </p>
            ) : (
              <select
                value={order.paymentStatus || (order.isPaid ? 'paid' : 'pending')}
                disabled={isUpdatingPayment}
                onChange={(e) => handlePaymentStatusChange(e.target.value)}
                className="mt-2 w-full rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm font-medium text-ink"
              >
                {paymentStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            )}
            <p className="mt-2 text-xs capitalize text-ink/50">Payment method: {order.paymentMethod}</p>
          </div>

          <div className="border-t border-ink/10 pt-4">
            <h3 className="text-sm font-semibold text-ink">Shipping Address</h3>
            <p className="mt-2 text-sm text-ink/70">
              {order.shippingAddress.fullName}
              <br />
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 && <>, {order.shippingAddress.line2}</>}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
              <br />
              {order.shippingAddress.phone}
            </p>
          </div>

          <div className="border-t border-ink/10 pt-4 text-sm">
            {order.orderSource === 'manual' && order.cataloguePrice > order.itemsPrice ? (
              <>
                <div className="flex justify-between text-ink/70">
                  <span>Catalogue Price</span>
                  <span>₹{order.cataloguePrice}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Manual Price Discount</span>
                  <span>-₹{order.cataloguePrice - order.itemsPrice}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-ink/70">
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
            <div className="flex justify-between text-ink/70">
              <span>Shipping</span>
              <span>{order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}</span>
            </div>
            {order.whatsappCharge > 0 && (
              <div className="flex justify-between text-ink/70">
                <span>WhatsApp Order Charge</span>
                <span>₹{order.whatsappCharge}</span>
              </div>
            )}
            <div className="mt-2 flex justify-between border-t border-ink/10 pt-2 font-semibold text-ink">
              <span>Total</span>
              <span>₹{order.totalPrice}</span>
            </div>
          </div>

          {(order.giftMessage || order.orderNotes) && (
            <div className="border-t border-ink/10 pt-4 text-sm">
              {order.giftMessage && (
                <div className="mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Gift Message</p>
                  <p className="mt-1 text-ink/70">{order.giftMessage}</p>
                </div>
              )}
              {order.orderNotes && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Order Notes</p>
                  <p className="mt-1 text-ink/70">{order.orderNotes}</p>
                </div>
              )}
            </div>
          )}

          <div className="border-t border-ink/10 pt-4 text-sm text-ink/70">
            <p>{order.isPaid ? `Paid on ${new Date(order.paidAt).toLocaleDateString()}` : 'Not yet paid'}</p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        title="Delete this order?"
        description={`Order #${order._id.slice(-8).toUpperCase()} will be removed from order lists. Accounting records will remain for audit.`}
        confirmLabel="Delete Order"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteConfirmOpen(false)}
      />
    </div>
  );
};

export default OrderDetailPage;