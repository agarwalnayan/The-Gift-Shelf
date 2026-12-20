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
      <div className="container-tgs py-16">
        <EmptyState
          illustration={
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-50 text-primary-300">
              <HiOutlineShoppingBag size={44} />
            </div>
          }
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Explore our collection to find the perfect gift."
          action={<Button onClick={() => navigate('/products')}>Continue Shopping</Button>}
        />
      </div>
    );
  }

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#fffaf4] via-white to-[#fff3f5] py-8 sm:py-12">
      <div aria-hidden="true" className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#166534]/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#ec4899]/10 blur-3xl" />
      <div className="container-tgs relative">
      <Link
        to="/products"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition-colors hover:text-primary-600"
      >
        <HiArrowLeft size={16} />
        Continue shopping
      </Link>

      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b21f36]">Your thoughtful picks</p>
      <h1 className="mb-1 mt-1 font-display text-2xl font-semibold text-charcoal sm:text-3xl">Your Winter Gift Bag</h1>
      <p className="mb-4 text-sm text-charcoal/60">
        {itemCount} {itemCount === 1 ? 'item' : 'items'}
      </p>

      <div className="grid gap-6 sm:gap-8 md:grid-cols-3 md:items-start md:gap-10 lg:gap-12">
        <div className="min-w-0 rounded-[1.75rem] border border-[#b21f36]/10 bg-white/95 px-4 py-4 shadow-[0_20px_60px_-35px_rgba(178,31,54,.45)] backdrop-blur sm:px-5 sm:py-5 md:col-span-2 md:px-6 md:py-6">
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