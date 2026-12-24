import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import { getMyOrdersApi } from '../api/orderApi.js';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out For Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];

const statusTone = (status) => {
  if (status === 'delivered') return 'border-[#166534]/[0.25] bg-[#f2f6f3] text-[#14552d]';
  if (status === 'cancelled' || status === 'returned') return 'border-[#8e1b32]/[0.25] bg-[#fbf1f2] text-[#8e1b32]';
  if (status === 'shipped' || status === 'out_for_delivery') return 'border-[#c9a35a]/[0.5] bg-[#fbf5ea] text-[#8a5a1c]';
  return 'border-[#402820]/[0.15] bg-[#fbf7f1] text-[#402820]/[0.7]';
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getMyOrdersApi()
      .then(({ data }) => setOrders(data.data.orders))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner">
        <p className="page-eyebrow">Your gifting history</p>
        <h1 className="page-title">
          My <em className="font-normal italic text-[#742029]">orders.</em>
        </h1>
        <p className="page-lead">Track every thoughtful parcel from our studio to their doorstep.</p>
      </header>

      {orders.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            title="No orders yet"
            description="Your order history will appear here once you place your first order."
            action={
              <Link to="/products">
                <Button>Explore gifts</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="border-t border-[#402820]/[0.12]">
          {orders.map((order) => {
            const status = order.orderStatus;
            const label = statusOptions.find((o) => o.value === status)?.label || status;
            const itemCount = order.orderItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
            return (
              <Link
                key={order._id}
                to={`/account/orders/${order._id}`}
                className="group flex flex-wrap items-center justify-between gap-4 border-b border-[#402820]/[0.12] py-5 transition-colors hover:bg-[#fbf5ea]/[0.6] sm:flex-nowrap sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#742029]">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="mt-1.5 text-[12.5px] text-[#402820]/[0.55]">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </p>
                </div>

                <div className="flex items-center gap-4 sm:gap-6">
                  <span className={`border px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] ${statusTone(status)}`}>
                    {label}
                  </span>
                  <span className="font-display text-[19px] font-medium tabular-nums text-[#2a1d17]">₹{order.totalPrice}</span>
                  <HiOutlineArrowRight size={16} className="shrink-0 text-[#402820]/[0.3] transition-all group-hover:translate-x-0.5 group-hover:text-[#742029]" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
