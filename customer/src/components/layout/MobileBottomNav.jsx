import { NavLink } from 'react-router-dom';
import { HiOutlineHome, HiOutlineSquares2X2, HiOutlineShoppingBag, HiOutlineHeart, HiOutlineUser } from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';

const navItemClass = ({ isActive }) =>
  `relative flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-all ${
    isActive
      ? 'text-[#b21f36] after:absolute after:bottom-0 after:h-0.5 after:w-8 after:rounded-full after:bg-gradient-to-r after:from-[#b21f36] after:to-[#166534]'
      : 'text-charcoal/50 hover:text-[#b21f36]'
  }`;

const MobileBottomNav = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#b21f36]/10 bg-white/95 shadow-[0_-12px_35px_-20px_rgba(178,31,54,.55)] backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid grid-cols-5">
        <NavLink to="/" end className={navItemClass}>
          <HiOutlineHome size={20} />
          Home
        </NavLink>

        <NavLink to="/products" className={navItemClass}>
          <HiOutlineSquares2X2 size={20} />
          Shop
        </NavLink>

        <NavLink to="/wishlist" className={navItemClass}>
          <HiOutlineHeart size={20} />
          Wishlist
        </NavLink>

        <NavLink to="/cart" className={navItemClass}>
          <span className="relative">
            <HiOutlineShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-[#b21f36] to-[#ec4899] text-[9px] font-semibold text-white shadow-sm">
                {itemCount}
              </span>
            )}
          </span>
          Cart
        </NavLink>

        <NavLink to={user ? '/account' : '/login'} className={navItemClass}>
          <HiOutlineUser size={20} />
          Account
        </NavLink>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
