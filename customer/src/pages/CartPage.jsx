import { useNavigate, Link } from 'react-router-dom';
import { HiArrowLeft, HiOutlineShoppingBag } from 'react-icons/hi2';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import CartItem from '../components/cart/CartItem.jsx';
import CartSummary from '../components/cart/CartSummary.jsx';
import CrossSellProducts from '../components/cart/CrossSellProducts.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';

const CartPage = () => {
  const { cart, isLoading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (isLoading) return <Loader fullScreen />;

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container-tgs page-shell">
        <EmptyState
          illustration={
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#c9a35a]/[0.4] bg-[#fbf5ea] text-[#742029]">
              <HiOutlineShoppingBag size={30} strokeWidth={1.4} />
            </div>
          }
          title="Your gift bag is empty"
          description="Looks like you haven't added anything yet. Explore the collection to find something thoughtful."
          action={<Button onClick={() => navigate('/products')}>Continue shopping</Button>}
        />
      </div>
    );
  }

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="container-tgs page-shell">
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.55] transition-colors hover:text-[#742029]"
      >
        <HiArrowLeft size={14} />
        Continue shopping
      </Link>

      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#402820]/[0.12] pb-7 sm:mb-10">
        <div>
          <p className="page-eyebrow">Your thoughtful picks</p>
          <h1 className="page-title">
            Your <em className="font-normal italic text-[#742029]">gift bag.</em>
          </h1>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.5]">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · Wrapped with care
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-3 md:items-start lg:gap-12">
        <div className="min-w-0 border border-[#402820]/[0.12] bg-[#fffdf8] px-4 sm:px-6 md:col-span-2">
          {cart.items.map((item) => (
            <CartItem key={item._id} item={item} />
          ))}
          <CrossSellProducts excludeProductIds={cart.items.map((item) => item.product._id)} limit={4} />
        </div>

        <CartSummary items={cart.items} onCheckout={handleCheckout} isGuest={!user} sticky />
      </div>
    </div>
  );
};

export default CartPage;
