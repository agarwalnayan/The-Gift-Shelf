import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiOutlineEye, HiOutlineEyeSlash, HiOutlineShieldCheck } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import AuthWinterPanel from '../components/layout/AuthWinterPanel.jsx';
import { SnowCapCorner } from '../components/winter/FestiveSVGs.jsx';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

      await register(form);

      const redirectTo = location.state?.from?.pathname || (hasGuestCart ? '/cart' : '/');
      navigate(redirectTo);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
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

          <div className="relative mb-6 inline-flex w-full rounded-full border border-[#402820]/10 bg-[#faf6f0] p-1">
            <Link
              to="/login"
              state={location.state}
              className="flex-1 rounded-full py-2 text-center text-xs font-semibold text-[#402820]/60 transition-colors hover:text-[#402820]"
            >
              Sign In
            </Link>
            <span className="flex-1 rounded-full bg-white py-2 text-center text-xs font-bold text-[#8e1b32] shadow-sm">
              Create Account
            </span>
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8e1b32]">
            Join The Gift Shelf
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#402820]">
            {isCheckoutFlow ? 'One quick step' : 'Create your festive account'}
          </h1>
          <p className="mt-2 text-sm text-[#402820]/65">
            {isCheckoutFlow
              ? 'Save your details to finish checkout — your bag stays intact.'
              : 'Save gift wishlists, addresses, and track every winter surprise.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Full Name"
              autoComplete="name"
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <Input
              label="Phone Number (for delivery updates)"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98XXX XXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a secure password"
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

            <p className="inline-flex items-center gap-1.5 text-xs text-[#166534]">
              <HiOutlineShieldCheck size={14} />
              We never spam — only order &amp; gift updates.
            </p>

            <Button type="submit" isLoading={isLoading} className="w-full rounded-xl py-3.5">
              Create Account &amp; Continue
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#402820]/60">
            Already have an account?{' '}
            <Link to="/login" state={location.state} className="font-semibold text-[#8e1b32] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
