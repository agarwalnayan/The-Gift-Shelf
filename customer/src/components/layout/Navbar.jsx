import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  HiOutlineShoppingBag,
  HiOutlineUser,
  HiOutlineHeart,
  HiBars3,
  HiXMark,
  HiOutlineMagnifyingGlass,
  HiOutlineBell,
  HiOutlineArrowRight,
} from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { getUnreadCountApi } from '../../api/notificationApi.js';

const navLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop All', to: '/products' },
  { label: 'Categories', to: '/categories' },
  { label: 'Collections', to: '/collections' },
  { label: 'Our Story', to: '/about' },
];

const navLinkClass = ({ isActive }) =>
  `relative py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-[#8e1b32] after:transition-transform after:duration-300 ${
    isActive
      ? 'text-[#8e1b32] after:scale-x-100'
      : 'text-[#402820]/[0.7] hover:text-[#2a1d17] after:scale-x-0 hover:after:scale-x-100'
  }`;

const Navbar = () => {
  const { user } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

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
      } catch {
        if (isMounted) setUnreadCount(0);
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

  useEffect(() => {
    if (!isMenuOpen && !isSearchOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, isSearchOpen]);

  const iconButton =
    'relative flex h-9 w-9 items-center justify-center text-[#402820]/[0.75] transition-colors hover:text-[#8e1b32]';

  return (
    <header className="sticky top-0 z-40 border-b border-[#402820]/[0.12] bg-[#fbf7f1]">
      <div className="container-tgs grid h-[70px] grid-cols-[1fr_auto_1fr] items-center gap-2 sm:h-[76px] lg:flex lg:h-20 lg:justify-between">
        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen((open) => !open);
              setIsSearchOpen(false);
            }}
            className={`${iconButton} -ml-1.5`}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMenuOpen ? <HiXMark size={23} /> : <HiBars3 size={23} />}
          </button>
        </div>

        {/* Brand */}
        <Link
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className="group flex min-w-0 items-center justify-center gap-2.5 lg:justify-start"
          aria-label="The Gift Shelf home"
        >
          <img
            src="/logo.png"
            alt="The Gift Shelf logo"
            className="h-9 w-9 shrink-0 rounded-full object-contain sm:h-10 sm:w-10"
          />
          <span className="flex min-w-0 flex-col items-start">
            <span className="truncate font-display text-[19px] font-semibold leading-none tracking-[-0.02em] text-[#2a1d17] transition-colors group-hover:text-[#742029] sm:text-[21px]">
              The Gift Shelf
            </span>
            <span className="mt-1 hidden text-[7.5px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]/[0.75] sm:block">
              Craft your own box of happiness
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen((open) => !open);
              setIsMenuOpen(false);
            }}
            className={iconButton}
            aria-label={isSearchOpen ? 'Close search' : 'Search'}
            aria-expanded={isSearchOpen}
            aria-controls="site-search"
          >
            {isSearchOpen ? <HiXMark size={20} /> : <HiOutlineMagnifyingGlass size={20} />}
          </button>

          <Link
            to="/wishlist"
            className={`${iconButton} hidden md:flex`}
            aria-label="Wishlist"
          >
            <HiOutlineHeart size={21} />
          </Link>

          {safeUser && safeUser._id && (
            <Link
              to="/account/notifications"
              className={`${iconButton} hidden md:flex`}
              aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            >
              <HiOutlineBell size={21} />
              {unreadCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#8e1b32] text-[9px] font-semibold text-[#fffaf4]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )}

          <Link
            to={safeUser ? '/account' : '/login'}
            className={`${iconButton} hidden md:flex`}
            aria-label="Account"
          >
            <HiOutlineUser size={21} />
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            className={iconButton}
            aria-label={`Shopping bag${itemCount > 0 ? `, ${itemCount} items` : ''}`}
          >
            <HiOutlineShoppingBag size={21} />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#742029] px-1 text-[9px] font-semibold text-[#fffaf4]">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Search drawer */}
      {isSearchOpen && (
        <div id="site-search" className="border-t border-[#402820]/[0.1] bg-[#fffdf8]">
          <form onSubmit={submitSearch} className="container-tgs flex items-end gap-3 py-5 sm:py-6">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="site-search-input"
                className="mb-2 block text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]"
              >
                Search the shelf
              </label>
              <input
                id="site-search-input"
                autoFocus
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="A name, an occasion, a keepsake…"
                className="w-full border-0 border-b border-[#402820]/[0.25] bg-transparent px-0 pb-2.5 font-display text-2xl text-[#2a1d17] placeholder:text-[#402820]/[0.3] focus:border-[#12372a] focus:outline-none focus:ring-0 sm:text-3xl"
              />
            </div>
            <button type="submit" className="btn-primary shrink-0 px-5 py-3">
              <span className="hidden sm:inline">Search</span>
              <HiOutlineArrowRight size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Mobile navigation */}
      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="animate-fade-in border-t border-[#402820]/[0.1] bg-[#fbf7f1] lg:hidden"
        >
          <div className="container-tgs flex flex-col py-4">
            {navLinks.map((link, index) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-baseline justify-between border-b border-[#402820]/[0.08] py-3.5 font-display text-[22px] leading-none tracking-[-0.01em] transition-colors last:border-0 ${
                    isActive ? 'text-[#8e1b32]' : 'text-[#2a1d17]'
                  }`
                }
              >
                {link.label}
                <span className="font-body text-[9px] font-semibold uppercase tracking-[0.22em] text-[#402820]/[0.35]">
                  0{index + 1}
                </span>
              </NavLink>
            ))}

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.6]">
              <Link to="/wishlist" onClick={() => setIsMenuOpen(false)} className="hover:text-[#8e1b32]">
                Wishlist
              </Link>
              <Link to={safeUser ? '/account' : '/login'} onClick={() => setIsMenuOpen(false)} className="hover:text-[#8e1b32]">
                {safeUser ? 'My Account' : 'Sign In'}
              </Link>
              <Link to="/help" onClick={() => setIsMenuOpen(false)} className="hover:text-[#8e1b32]">
                Help
              </Link>
              <Link to="/about" onClick={() => setIsMenuOpen(false)} className="hover:text-[#8e1b32]">
                Contact
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
