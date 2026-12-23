import { NavLink } from 'react-router-dom';
import { HiOutlineHome, HiOutlineSquares2X2, HiOutlineShoppingBag, HiOutlineHeart, HiOutlineUser } from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';

const navItemClass = ({ isActive }) =>
  `relative flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-all ${
    isActive
      ? 'text-[#8e1b32] after:absolute after:bottom-0 after:h-0.5 after:w-8 after:rounded-full after:bg-[#8e1b32]'
      : 'text-[#402820]/55 hover:text-[#8e1b32]'
  }`;

const MobileBottomNav = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#402820]/10 bg-white/95 shadow-[0_-12px_35px_-22px_rgba(42,29,23,.35)] backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden">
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
              <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-[#8e1b32] to-[#a83a4c] text-[9px] font-semibold text-white shadow-sm">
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
