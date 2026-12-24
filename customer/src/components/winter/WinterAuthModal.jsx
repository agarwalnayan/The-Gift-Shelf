import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineEye, HiOutlineEyeSlash, HiOutlineGift, HiOutlineShieldCheck, HiXMark } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { SnowCapCorner } from './FestiveSVGs.jsx';

/**
 * Cozy winter-framed Login / Signup Modal with snow-dusted border.
 * Keeps buyers in context without losing their cart or product page.
 */
const WinterAuthModal = ({ isOpen, onClose, initialMode = 'login', onAuthenticated, subtitle }) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login({ email: form.email, password: form.password })
          : await register({
              name: form.name,
              email: form.email,
              phone: form.phone,
              password: form.password,
            });
      onAuthenticated?.(user);
      onClose?.();
    } catch (error) {
      toast.error(error.response?.data?.message || (mode === 'login' ? 'Sign in failed' : 'Sign up failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#120b09]/[0.6] p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="winter-auth-modal-title"
        className="snow-dusted-border animate-scale-in relative w-full max-w-md overflow-hidden rounded-[2rem] border border-[#b78a3c]/[0.3] bg-[#fffaf4] p-6 sm:p-8"
      >
        <SnowCapCorner className="pointer-events-none absolute left-0 top-0 h-6 w-16 opacity-95" />
        <SnowCapCorner className="pointer-events-none absolute right-0 top-0 h-6 w-16 opacity-95" flip />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#402820]/[0.65] shadow-sm hover:text-[#8e1b32]"
        >
          <HiXMark size={18} />
        </button>

        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#12372a] to-[#b91c3d] text-[#f9edcf] shadow-md">
            <HiOutlineGift size={20} />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8e1b32]">
              Welcome back to The Gift Shelf
            </p>
            <h2 id="winter-auth-modal-title" className="font-display text-xl font-semibold text-[#402820]">
              {mode === 'login' ? 'Sign in quickly' : 'Create your account'}
            </h2>
          </div>
        </div>

        {subtitle && <p className="mb-4 text-xs text-[#402820]/[0.65]">{subtitle}</p>}

        <div className="mb-5 flex rounded-full border border-[#402820]/[0.1] bg-white p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-all ${
              mode === 'login'
                ? 'bg-[#8e1b32] text-white shadow-sm'
                : 'text-[#402820]/[0.65] hover:text-[#402820]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-all ${
              mode === 'register'
                ? 'bg-[#166534] text-white shadow-sm'
                : 'text-[#402820]/[0.65] hover:text-[#402820]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <Input
              label="Full Name"
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          )}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          {mode === 'register' && (
            <Input
              label="Phone (optional)"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          )}
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-[38px] text-[#402820]/[0.5] hover:text-[#402820]"
            >
              {showPassword ? <HiOutlineEyeSlash size={18} /> : <HiOutlineEye size={18} />}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1 text-[#166534]">
              <HiOutlineShieldCheck size={14} />
              Secure TGS sign-in
            </span>
            {mode === 'login' && (
              <Link to="/forgot-password" onClick={onClose} className="font-medium text-[#8e1b32] hover:underline">
                Forgot password?
              </Link>
            )}
          </div>

          <Button type="submit" isLoading={isLoading} className="w-full rounded-xl py-3">
            {mode === 'login' ? 'Sign In & Continue' : 'Create Account & Continue'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default WinterAuthModal;
