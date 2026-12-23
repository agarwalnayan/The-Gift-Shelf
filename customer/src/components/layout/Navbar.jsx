import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { HiOutlineShoppingBag, HiOutlineUser, HiOutlineHeart, HiBars3, HiXMark, HiOutlineMagnifyingGlass, HiOutlineBell } from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { getUnreadCountApi } from '../../api/notificationApi.js';
import AmbienceToggle from '../winter/AmbienceToggle.jsx';

const navLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop', to: '/products' },
  { label: 'Categories', to: '/categories' },
  { label: 'Collections', to: '/collections' },
  { label: 'About', to: '/about' },
];

const navLinkClass = ({ isActive }) =>
  `relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-gradient-to-r after:from-[#b21f36] after:to-[#166534] after:transition-transform ${isActive ? 'text-[#b21f36] after:scale-x-100' : 'text-charcoal/70 hover:text-charcoal after:scale-x-0 hover:after:scale-x-100'}`;

const Navbar = () => {
  const { user } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Safe user check
  const safeUser = user && typeof user === 'object' ? user : null;

  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;
    
    const fetchUnreadCount = async () => {
      try {
        if (!safeUser) {
          setUnreadCount(0);
          return;
        }

        const { data } = await getUnreadCountApi();
        if (!isMounted) return;
        const count = data?.data?.unreadCount;
        setUnreadCount(typeof count === 'number' ? count : 0);
      } catch (error) {
        console.error('Failed to fetch unread count:', error);
        if (isMounted) {
          setUnreadCount(0);
        }
      }
    };

    fetchUnreadCount();
    const intervalId = window.setInterval(fetchUnreadCount, 60 * 1000);
    window.addEventListener('tgs:notifications-updated', fetchUnreadCount);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener('tgs:notifications-updated', fetchUnreadCount);
    };
  }, [safeUser]);

  const submitSearch = (event) => {
    event.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
    setIsSearchOpen(false);
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#402820]/10 bg-[#fffaf4]/95 shadow-[0_8px_28px_-22px_rgba(64,40,32,0.45)] backdrop-blur-xl">
      <div className="container-tgs flex h-16 items-center justify-between gap-2 sm:h-20">
        <button
          onClick={() => setIsMenuOpen((open) => !open)}
          className="flex h-9 w-9 shrink-0 items-center justify-center text-charcoal/70 md:hidden"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMenuOpen ? <HiXMark size={22} /> : <HiBars3 size={22} />}
        </button>

        <Link to="/" className="group flex min-w-0 items-center gap-2 sm:gap-2.5">
          <img
            src="/logo.png"
            alt="The Gift Shelf logo"
            className="h-8 w-8 shrink-0 rounded-full object-contain transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10"
          />
          <span className="truncate font-display text-base font-semibold tracking-tight text-charcoal transition-colors group-hover:text-[#8e1b32] sm:text-xl lg:text-2xl">
            The Gift Shelf
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <AmbienceToggle inline />

          <button
            onClick={() => setIsSearchOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal/70 transition-colors hover:bg-[#8e1b32]/10 hover:text-[#8e1b32]"
            aria-label="Search"
            aria-expanded={isSearchOpen}
            aria-controls="site-search"
          >
            <HiOutlineMagnifyingGlass size={20} />
          </button>

          <Link
            to="/wishlist"
            className="hidden rounded-full p-2 text-charcoal/70 transition-all hover:-translate-y-0.5 hover:bg-[#b21f36]/10 hover:text-[#b21f36] md:block"
            aria-label="Wishlist"
          >
            <HiOutlineHeart size={22} />
          </Link>

          {safeUser && safeUser._id && (
            <Link
              to="/account/notifications"
              className="relative rounded-full p-2 text-charcoal/70 transition-all hover:-translate-y-0.5 hover:bg-[#b21f36]/10 hover:text-[#b21f36]"
              aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            >
              <HiOutlineBell size={22} />
              {typeof unreadCount === 'number' && unreadCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-semibold text-cream">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            className="relative rounded-full p-2 text-charcoal/70 transition-all hover:-translate-y-0.5 hover:bg-[#b21f36]/10 hover:text-[#b21f36]"
            aria-label="Cart"
          >
            <HiOutlineShoppingBag size={22} />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-semibold text-cream">
                {itemCount}
              </span>
            )}
          </button>

          <Link
            to={safeUser ? '/account' : '/login'}
            className="hidden rounded-full p-2 text-charcoal/70 transition-all hover:-translate-y-0.5 hover:bg-[#b21f36]/10 hover:text-[#b21f36] md:block"
            aria-label="Account"
          >
            <HiOutlineUser size={22} />
          </Link>
        </div>
      </div>

      {isSearchOpen && (
        <div className="border-t border-charcoal/10 bg-cream">
          <form id="site-search" onSubmit={submitSearch} className="container-tgs flex items-center gap-2 py-3">
            <input
              autoFocus
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search for gifts…"
              aria-label="Search for gifts"
              className="input-field"
            />
            <button type="submit" className="btn-primary shrink-0 px-4 py-2.5">
              Search
            </button>
          </form>
        </div>
      )}

      {isMenuOpen && (
        <nav id="mobile-navigation" className="border-t border-charcoal/10 bg-cream md:hidden">
          <div className="container-tgs flex flex-col py-3">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `border-b border-charcoal/5 py-3 text-sm font-medium last:border-0 ${isActive ? 'text-primary-600' : 'text-charcoal/70'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;