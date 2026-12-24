import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineTag, HiOutlineXMark } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const CouponInput = ({ couponCode }) => {
  const { applyCoupon, removeCoupon } = useCart();
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState('');

  const handleApply = async (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    setIsApplying(true);
    setError('');
    try {
      await applyCoupon(code.trim());
      setCode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemove = async () => {
    if (isRemoving) return;
    setIsRemoving(true);
    setError('');
    try {
      await removeCoupon();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove coupon. Please try again.');
    } finally {
      setIsRemoving(false);
    }
  };

  if (couponCode) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 border border-[#12372a]/[0.2] bg-[#f2f6f3] px-3.5 py-3">
          <span className="flex items-center gap-2 text-[12.5px] font-medium text-[#14552d]">
            <HiOutlineTag size={15} />
            {couponCode} applied
          </span>
          <button
            type="button"
            onClick={handleRemove}
            disabled={isRemoving}
            className="flex items-center gap-1 text-[11px] font-medium text-[#14552d]/[0.65] transition-colors hover:text-[#8e1b32] disabled:opacity-50"
          >
            <HiOutlineXMark size={13} />
            {isRemoving ? 'Removing…' : 'Remove'}
          </button>
        </div>
        {error && <p role="alert" className="text-xs text-[#8e1b32]">{error}</p>}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="border border-dashed border-[#402820]/[0.2] px-4 py-3.5 text-center">
        <p className="text-[12.5px] text-[#402820]/[0.65]">Have a coupon code?</p>
        <Link
          to="/login"
          state={{ from: { pathname: '/cart' } }}
          className="mt-1 inline-block text-[12.5px] font-semibold text-[#742029] underline-offset-4 hover:underline"
        >
          Sign in to apply it
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleApply} className="space-y-1.5">
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="Enter coupon code"
          aria-label="Coupon code"
          className="input-field flex-1"
        />
        <button
          type="submit"
          disabled={isApplying || !code.trim()}
          className="inline-flex h-[46px] shrink-0 items-center justify-center border border-[#2a1d17] bg-[#2a1d17] px-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#fffaf4] transition-colors hover:border-[#12372a] hover:bg-[#12372a] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isApplying ? 'Applying…' : 'Apply'}
        </button>
      </div>
      {error && <p className="text-xs text-[#8e1b32]">{error}</p>}
    </form>
  );
};

export default CouponInput;
