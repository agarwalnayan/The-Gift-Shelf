import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiOutlineEye, HiOutlineEyeSlash, HiOutlineShieldCheck } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import AuthWinterPanel from '../components/layout/AuthWinterPanel.jsx';
import { SnowCapCorner } from '../components/winter/FestiveSVGs.jsx';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const accountCreated = location.state?.accountCreated;
  const prefillEmail = location.state?.email;

  useEffect(() => {
    if (prefillEmail) {
      setForm((prev) => ({ ...prev, email: prefillEmail }));
    }
  }, [prefillEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const guestCartStr = localStorage.getItem('tgs_guest_cart');
      let hasGuestCart = false;
      try {
        hasGuestCart = guestCartStr && JSON.parse(guestCartStr)?.items?.length > 0;
      } catch {
        // Ignore parse error
      }

      await login(form);

      const redirectTo = location.state?.from?.pathname || (hasGuestCart ? '/cart' : '/');
      navigate(redirectTo);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const isCheckoutFlow = location.state?.from?.pathname === '/checkout';

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#fffaf4] via-[#faf6f0] to-[#f2f7f3] px-4 py-10 sm:px-6 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#166534]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#b91c3d]/10 blur-3xl" />
      <div className="container-tgs relative grid max-w-5xl gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-stretch">
        <AuthWinterPanel isCheckoutFlow={isCheckoutFlow} />

        <div className="snow-dusted-border relative w-full overflow-hidden rounded-[2rem] border border-[#b78a3c]/25 bg-white/95 p-6 backdrop-blur sm:p-8 lg:p-10">
          <SnowCapCorner className="pointer-events-none absolute left-0 top-0 h-6 w-16 opacity-90" />
          <SnowCapCorner className="pointer-events-none absolute right-0 top-0 h-6 w-16 opacity-90" flip />

          {/* Quick switch tabs */}
          <div className="relative mb-6 inline-flex w-full rounded-full border border-[#402820]/10 bg-[#faf6f0] p-1">
            <span className="flex-1 rounded-full bg-white py-2 text-center text-xs font-bold text-[#8e1b32] shadow-sm">
              Sign In
            </span>
            <Link
              to="/register"
              state={location.state}
              className="flex-1 rounded-full py-2 text-center text-xs font-semibold text-[#402820]/60 transition-colors hover:text-[#402820]"
            >
              Create Account
            </Link>
          </div>

          {accountCreated && (
            <div className="mb-5 rounded-xl border border-[#166534]/20 bg-[#f2f7f3] p-4">
              <p className="text-sm text-[#14552d]">
                Your TGS account has been created. Please sign in using the password you just created.
              </p>
            </div>
          )}

          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8e1b32]">
            {isCheckoutFlow ? 'Express Winter Checkout' : 'Welcome back to The Gift Shelf'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#402820]">
            {isCheckoutFlow ? 'Almost there!' : 'Sign in & unwrap joy'}
          </h1>
          <p className="mt-2 text-sm text-[#402820]/65">
            {isCheckoutFlow
              ? 'Sign in to complete your order — your festive gift bag is safely saved.'
              : 'Access your saved gifts, live order tracking, and winter hampers.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-[38px] text-[#402820]/50 hover:text-[#402820]"
              >
                {showPassword ? <HiOutlineEyeSlash size={18} /> : <HiOutlineEye size={18} />}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-[#166534]">
                <HiOutlineShieldCheck size={14} />
                Encrypted &amp; secure
              </span>
              <Link to="/forgot-password" className="font-medium text-[#8e1b32] hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" isLoading={isLoading} className="w-full rounded-xl py-3.5">
              Sign In to The Gift Shelf
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#402820]/60">
            New here?{' '}
            <Link to="/register" state={location.state} className="font-semibold text-[#8e1b32] hover:underline">
              Create your free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
