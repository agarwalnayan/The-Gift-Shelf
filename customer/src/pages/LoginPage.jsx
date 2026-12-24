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
    <div className="bg-transparent px-4 py-10 sm:px-6 sm:py-16 lg:py-20">

      <div className="container-tgs relative grid max-w-5xl items-stretch gap-8 lg:grid-cols-[1.02fr_0.98fr]">
        <AuthWinterPanel isCheckoutFlow={isCheckoutFlow} />

        <div className="relative flex w-full flex-col justify-center overflow-hidden border border-[#402820]/[0.12] bg-[#fffdf8] p-6 sm:p-8 lg:p-10">

          <div className="relative">
            {/* Quick switch tabs */}
            <div className="mb-8 inline-flex w-full border-b border-[#402820]/[0.12]">
              <span className="flex-1 border-b-2 border-[#742029] py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[#742029]">
                Sign In
              </span>
              <Link
                to="/register"
                state={location.state}
                className="flex-1 border-b-2 border-transparent py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.5] transition-colors hover:text-[#402820]"
              >
                Create Account
              </Link>
            </div>

            {accountCreated && (
              <div className="mb-6 border border-[#166534]/[0.2] bg-[#f2f6f3] px-4 py-3.5">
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
            <h1 className="mt-4 font-display text-[2.1rem] font-medium leading-[1.05] tracking-[-0.025em] text-[#2a1d17] sm:text-[2.6rem]">
              {isCheckoutFlow ? (
                <>
                  Almost there —{' '}
                  <em className="font-normal italic text-[#742029]">secure your gifts.</em>
                </>
              ) : (
                <>
                  Welcome back to{' '}
                  <em className="font-normal italic text-[#742029]">the shelf.</em>
                </>
              )}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#402820]/[0.65]">
              {isCheckoutFlow
                ? 'Sign in to complete your order — your gift bag is safely saved.'
                : 'Access your saved gifts, live order tracking, and your personal gifting shelf.'}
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
                  className="absolute right-3 top-[36px] rounded-md text-[#402820]/[0.45] transition-colors hover:text-[#402820] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a35a]/[0.5]"
                >
                  {showPassword ? <HiOutlineEyeSlash size={18} /> : <HiOutlineEye size={18} />}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#166534]">
                  <HiOutlineShieldCheck size={14} />
                  Encrypted &amp; secure
                </span>
                <Link to="/forgot-password" className="font-medium text-[#742029] underline-offset-4 hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" isLoading={isLoading} className="mt-2 w-full py-3.5">
                Sign In to The Gift Shelf
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-[#402820]/[0.6]">
              New here?{' '}
              <Link
                to="/register"
                state={location.state}
                className="font-semibold text-[#742029] underline-offset-4 hover:underline"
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
