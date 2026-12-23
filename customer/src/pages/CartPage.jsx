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
      <div className="relative overflow-hidden bg-[#fbf7f1] py-16 sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-24 h-96 w-96 rounded-full bg-[#e8bd67]/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#12372a]/[0.07] blur-3xl" />
        <div className="container-tgs relative">
          <EmptyState
            illustration={
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#c9a35a]/25 bg-[#faf5ec] text-[#8e1b32]">
                <HiOutlineShoppingBag size={38} />
              </div>
            }
            title="Your gift bag is empty"
            description="Looks like you haven't added anything yet. Explore our collection to find the perfect gift."
            action={<Button onClick={() => navigate('/products')}>Continue Shopping</Button>}
          />
        </div>
      </div>
    );
  }

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="relative overflow-hidden bg-[#fbf7f1] py-8 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-24 h-96 w-96 rounded-full bg-[#e8bd67]/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#12372a]/[0.07] blur-3xl" />

      <div className="container-tgs relative">
        <Link
          to="/products"
          className="mb-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#402820]/55 transition-colors hover:text-[#8e1b32]"
        >
          <HiArrowLeft size={15} />
          Continue shopping
        </Link>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]">
                Your thoughtful picks
              </p>
            </div>
            <h1 className="mt-3 font-display text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#2a1d17] sm:text-[2.75rem]">
              Your <em className="font-medium italic text-[#8e1b32]">winter gift bag.</em>
            </h1>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#402820]/50">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} · Wrapped with care
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 md:items-start md:gap-8 lg:gap-12">
          <div className="min-w-0 rounded-[2rem] border border-[#402820]/10 bg-white/95 px-4 py-2 shadow-[0_30px_70px_-45px_rgba(42,29,23,0.45)] backdrop-blur sm:px-6 sm:py-3 md:col-span-2">
            {cart.items.map((item) => (
              <CartItem key={item._id} item={item} />
            ))}
            <CrossSellProducts excludeProductIds={cart.items.map((item) => item.product._id)} limit={4} />
          </div>

          <CartSummary items={cart.items} onCheckout={handleCheckout} isGuest={!user} sticky />
        </div>
      </div>
    </div>
  );
};

export default CartPage;
