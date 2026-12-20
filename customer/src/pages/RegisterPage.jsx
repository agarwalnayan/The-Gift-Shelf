import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import AuthWinterPanel from '../components/layout/AuthWinterPanel.jsx';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const guestCartStr = localStorage.getItem('tgs_guest_cart');
      let hasGuestCart = false;
      try {
        hasGuestCart = guestCartStr && JSON.parse(guestCartStr)?.items?.length > 0;
      } catch (e) {
        // Ignore parse error
      }

      await register(form);

      const redirectTo =
        location.state?.from?.pathname || (hasGuestCart ? '/cart' : '/');
      navigate(redirectTo);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const isCheckoutFlow = location.state?.from?.pathname === '/checkout';

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#fffaf4] via-white to-[#fff2f5] px-4 py-10 sm:px-6 sm:py-16">
      <div aria-hidden="true" className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#166534]/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#ec4899]/10 blur-3xl" />
      <div className="container-tgs relative grid max-w-5xl gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-stretch">
        <AuthWinterPanel isCheckoutFlow={isCheckoutFlow} />
        <div className="w-full rounded-[2rem] border border-[#b21f36]/10 bg-white/90 p-6 shadow-[0_25px_70px_-40px_rgba(178,31,54,.55)] backdrop-blur sm:p-8 lg:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b21f36]">A special place for you</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">
          {isCheckoutFlow ? 'One last step' : 'Create your account'}
        </h1>
        <p className="mt-2 text-sm text-charcoal/60">
          {isCheckoutFlow
            ? 'Create an account to complete your order — your bag is saved.'
            : 'Join The Gift Shelf community'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <Button type="submit" isLoading={isLoading} className="w-full rounded-xl">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal/60">
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-medium text-primary-600 hover:underline">
            Sign in
          </Link>
        </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
