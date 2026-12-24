import { NavLink } from 'react-router-dom';
import { HiOutlineHome, HiOutlineSquares2X2, HiOutlineShoppingBag, HiOutlineHeart, HiOutlineUser } from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';

const navItemClass = ({ isActive }) =>
  `relative flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors ${
    isActive
      ? 'text-[#742029] after:absolute after:top-0 after:h-[2px] after:w-7 after:bg-[#742029]'
      : 'text-[#402820]/[0.5] hover:text-[#742029]'
  }`;

const MobileBottomNav = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#402820]/[0.12] bg-[#fffdf8] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-5">
        <NavLink to="/" end className={navItemClass}>
          <HiOutlineHome size={20} strokeWidth={1.6} />
          Home
        </NavLink>

        <NavLink to="/products" className={navItemClass}>
          <HiOutlineSquares2X2 size={20} strokeWidth={1.6} />
          Shop
        </NavLink>

        <NavLink to="/wishlist" className={navItemClass}>
          <HiOutlineHeart size={20} strokeWidth={1.6} />
          Wishlist
        </NavLink>

        <NavLink to="/cart" className={navItemClass}>
          <span className="relative">
            <HiOutlineShoppingBag size={20} strokeWidth={1.6} />
            {itemCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#742029] px-1 text-[8px] font-semibold text-[#fffaf4]">
                {itemCount}
              </span>
            )}
          </span>
          Bag
        </NavLink>

        <NavLink to={user ? '/account' : '/login'} className={navItemClass}>
          <HiOutlineUser size={20} strokeWidth={1.6} />
          Account
        </NavLink>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
