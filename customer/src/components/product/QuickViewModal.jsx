import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineHeart, HiOutlineSparkles, HiXMark } from 'react-icons/hi2';

const QuickViewModal = ({ product, isOpen, onClose, onAddToBag }) => {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const finalPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const isPersonalizable = (product.customizationOptions || []).some((option) => option.isEnabled);

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#1a110d]/[0.55] p-0 sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#402820]/[0.15] bg-[#fffdf8] shadow-[0_30px_90px_-30px_rgba(26,17,13,.7)]"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center border border-[#402820]/[0.15] bg-[#fffdf8] text-[#402820]/[0.7] transition-colors hover:border-[#742029] hover:text-[#742029]"
        >
          <HiXMark size={18} />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[280px] overflow-hidden bg-[#f1e7da] md:min-h-[540px]">
            <img
              src={product.images?.[0]?.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1a110d]/[0.5] to-transparent" />
            <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
              {isPersonalizable && (
                <span className="bg-[#fffdf8]/[0.95] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#14552d]">
                  Personalisable
                </span>
              )}
              <span className="bg-[#742029] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#fffaf4]">
                Gift-ready wrap
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="tgs-kicker">A thoughtful find</p>
            <h2 id="quick-view-title" className="mt-3 font-display text-[1.75rem] font-medium leading-[1.1] tracking-[-0.02em] text-[#2a1d17] sm:text-[2rem]">
              {product.name}
            </h2>
            <p className="mt-3 font-display text-2xl font-semibold text-[#2a1d17]">₹{finalPrice}</p>
            {product.description && (
              <p className="mt-4 line-clamp-4 text-[13px] leading-relaxed text-[#402820]/[0.65]">{product.description}</p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="border border-[#402820]/[0.12] p-3">
                <HiOutlineHeart size={16} className="text-[#742029]" />
                <p className="mt-2 text-[11px] font-medium text-[#402820]/[0.75]">Made personal</p>
              </div>
              <div className="border border-[#402820]/[0.12] p-3">
                <HiOutlineSparkles size={16} className="text-[#b78a3c]" />
                <p className="mt-2 text-[11px] font-medium text-[#402820]/[0.75]">Beautifully wrapped</p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              {!isPersonalizable && (
                <button
                  type="button"
                  onClick={() => onAddToBag(product)}
                  className="btn-primary flex-1"
                >
                  Add to bag
                </button>
              )}
              <Link
                to={`/products/${product.slug}`}
                onClick={onClose}
                className={`${isPersonalizable ? 'btn-primary' : 'btn-secondary'} flex-1`}
              >
                {isPersonalizable ? 'Personalise this gift' : 'View details'}
                <HiOutlineArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
