import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiOutlineEye, HiOutlineEyeSlash, HiOutlineShieldCheck } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import AuthWinterPanel from '../components/layout/AuthWinterPanel.jsx';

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
    <div className="relative overflow-hidden bg-[#fbf7f1] px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-24 h-96 w-96 rounded-full bg-[#e8bd67]/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#12372a]/[0.07] blur-3xl" />

      <div className="container-tgs relative grid max-w-5xl items-stretch gap-8 lg:grid-cols-[1.02fr_0.98fr]">
        <AuthWinterPanel isCheckoutFlow={isCheckoutFlow} />

        <div className="relative flex w-full flex-col justify-center overflow-hidden rounded-[2.25rem] border border-[#402820]/10 bg-white/95 p-6 shadow-[0_35px_80px_-45px_rgba(42,29,23,0.45)] backdrop-blur sm:p-8 lg:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#e8bd67]/10 blur-2xl" />

          <div className="relative">
            {/* Quick switch tabs */}
            <div className="mb-8 inline-flex w-full rounded-full border border-[#402820]/10 bg-[#f7f1e8] p-1">
              <span className="flex-1 rounded-full bg-[#2a1d17] py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fffaf4] shadow-sm">
                Sign In
              </span>
              <Link
                to="/register"
                state={location.state}
                className="flex-1 rounded-full py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#402820]/55 transition-colors hover:text-[#402820]"
              >
                Create Account
              </Link>
            </div>

            {accountCreated && (
              <div className="mb-6 rounded-2xl border border-[#166534]/20 bg-[#f2f7f3] px-4 py-3.5">
                <p className="text-sm leading-relaxed text-[#14552d]">
                  Your TGS account has been created. Please sign in using the password you just created.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]">
                {isCheckoutFlow ? 'Secure Checkout · Sign In' : 'Welcome back to The Gift Shelf'}
              </p>
            </div>
            <h1 className="mt-4 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#2a1d17] sm:text-[2.5rem]">
              {isCheckoutFlow ? (
                <>
                  Almost there —{' '}
                  <em className="font-medium italic text-[#8e1b32]">secure your gifts.</em>
                </>
              ) : (
                <>
                  Welcome back to{' '}
                  <em className="font-medium italic text-[#8e1b32]">the shelf.</em>
                </>
              )}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#402820]/65">
              {isCheckoutFlow
                ? 'Sign in to complete your order — your festive gift bag is safely saved.'
                : 'Access your saved gifts, live order tracking, and winter hampers.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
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
                  className="absolute right-3 top-[36px] rounded-md text-[#402820]/45 transition-colors hover:text-[#402820] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a35a]/50"
                >
                  {showPassword ? <HiOutlineEyeSlash size={18} /> : <HiOutlineEye size={18} />}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#166534]">
                  <HiOutlineShieldCheck size={14} />
                  Encrypted &amp; secure
                </span>
                <Link to="/forgot-password" className="font-medium text-[#8e1b32] underline-offset-4 hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" isLoading={isLoading} className="mt-2 w-full py-3.5">
                Sign In to The Gift Shelf
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-[#402820]/60">
              New here?{' '}
              <Link
                to="/register"
                state={location.state}
                className="font-semibold text-[#8e1b32] underline-offset-4 hover:underline"
              >
                Create your free account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
