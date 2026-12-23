import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { HiOutlineArrowRightOnRectangle, HiOutlineChartBarSquare, HiOutlineClipboardDocumentList, HiOutlineScale, HiOutlineBanknotes, HiOutlineBookOpen } from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext.jsx';

const links = [
  { to: '/accounts', label: 'Overview', icon: HiOutlineChartBarSquare, end: true },
  { to: '/accounts/expenses', label: 'Expenses', icon: HiOutlineBanknotes },
  { to: '/accounts/journal', label: 'Journal & refunds', icon: HiOutlineBookOpen },
  { to: '/accounts/chart', label: 'Chart of accounts', icon: HiOutlineClipboardDocumentList },
  { to: '/accounts/trial-balance', label: 'Trial balance', icon: HiOutlineScale },
  { to: '/accounts/reconciliation', label: 'Reconciliation', icon: HiOutlineClipboardDocumentList },
];

const AccountsLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="flex min-h-16 items-center justify-between border-b border-ink/10 bg-white px-4 sm:px-8">
        <Link to="/accounts" className="font-semibold tracking-tight text-ink">
          TGS <span className="text-primary-700">Accounts</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-ink">{user?.name}</p>
            <p className="text-xs capitalize text-ink/50">{user?.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-2 text-ink/60 transition hover:bg-ink/5 hover:text-ink"
            aria-label="Sign out"
          >
            <HiOutlineArrowRightOnRectangle size={20} />
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-screen-2xl px-3 py-4 sm:px-6 lg:px-8">
        <nav aria-label="Accounts navigation" className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-primary-700 text-white shadow-sm' : 'bg-white text-ink/70 hover:bg-primary-50 hover:text-primary-800'
              }`}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AccountsLayout;
