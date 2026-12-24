import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HiOutlineUser, HiOutlineShoppingBag, HiOutlineHeart, HiOutlineMapPin, HiOutlineTicket, HiOutlineBell, HiOutlineQuestionMarkCircle, HiOutlineInformationCircle, HiOutlineArrowRight } from 'react-icons/hi2';

const AccountPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const menuItems = [
    {
      icon: HiOutlineUser,
      label: 'Profile',
      description: 'Manage your account details',
      action: () => navigate('/account/profile')
    },
    {
      icon: HiOutlineShoppingBag,
      label: 'Orders',
      description: 'View your order history',
      action: () => navigate('/account/orders')
    },
    {
      icon: HiOutlineHeart,
      label: 'Wishlist',
      description: 'View saved items',
      action: () => navigate('/wishlist')
    },
    {
      icon: HiOutlineMapPin,
      label: 'Saved Addresses',
      description: 'Manage delivery addresses',
      action: () => navigate('/account/addresses')
    },
    {
      icon: HiOutlineTicket,
      label: 'Coupons',
      description: 'View available coupons',
      action: () => navigate('/account/coupons')
    },
    {
      icon: HiOutlineBell,
      label: 'Notifications',
      description: 'Manage notifications',
      action: () => navigate('/account/notifications')
    },
    {
      icon: HiOutlineQuestionMarkCircle,
      label: 'Help & Support',
      description: 'Get help with your orders',
      action: () => navigate('/account/help')
    },
    {
      icon: HiOutlineInformationCircle,
      label: 'About TGS',
      description: 'Learn about The Gift Shelf',
      action: () => navigate('/about')
    }
  ];

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner">
        <p className="page-eyebrow">Your personal shelf</p>
        <h1 className="page-title">
          Welcome back, <em className="font-normal italic text-[#742029]">{user?.name?.split(' ')[0] || 'friend'}.</em>
        </h1>
        <p className="page-lead">Everything you love, thoughtfully kept in one place.</p>
      </header>

      <div className="grid gap-px border border-[#402820]/[0.12] bg-[#402820]/[0.12] sm:grid-cols-2 lg:grid-cols-3">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={item.action}
            className="group flex items-start gap-4 bg-[#fffdf8] p-6 text-left transition-colors duration-300 hover:bg-[#fbf5ea] sm:p-7"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#c9a35a]/[0.45] bg-[#fbf5ea] text-[#742029] transition-colors duration-300 group-hover:border-[#12372a] group-hover:bg-[#12372a] group-hover:text-[#fffaf4]">
              <item.icon size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[18px] font-medium tracking-[-0.01em] text-[#2a1d17]">{item.label}</span>
              <span className="mt-1 block text-[12.5px] leading-relaxed text-[#402820]/[0.6]">{item.description}</span>
            </span>
            <HiOutlineArrowRight size={17} className="mt-1 shrink-0 text-[#402820]/[0.3] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-[#742029]" />
          </button>
        ))}

        <button
          onClick={handleLogout}
          className="group flex items-start gap-4 bg-[#fffdf8] p-6 text-left transition-colors duration-300 hover:bg-[#fbf5ea] sm:p-7"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#8e1b32]/[0.25] bg-[#fbf5ea] text-[#8e1b32]">
            <HiOutlineArrowRight size={19} className="rotate-180" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[18px] font-medium tracking-[-0.01em] text-[#8e1b32]">Log out</span>
            <span className="mt-1 block text-[12.5px] leading-relaxed text-[#402820]/[0.6]">Sign out of your account</span>
          </span>
        </button>
      </div>
    </div>
  );
};

export default AccountPage;
