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
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#26130e]/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-[#fffaf4] shadow-[0_30px_90px_-30px_rgba(38,19,14,.7)] sm:rounded-[2rem]"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#402820]/70 shadow-md backdrop-blur transition-all hover:rotate-90 hover:text-[#8e1b32]"
        >
          <HiXMark size={20} />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[300px] overflow-hidden bg-[#f4e4d5] md:min-h-[560px]">
            <img
              src={product.images?.[0]?.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#26130e]/55 to-transparent" />
            <div className="absolute bottom-5 left-5 flex flex-wrap gap-2">
              {isPersonalizable && (
                <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#166534] shadow-sm backdrop-blur">
                  Personalizable
                </span>
              )}
              <span className="rounded-full bg-[#8e1b32]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur">
                Premium gift wrap
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8e1b32]">A thoughtful find</p>
            <h2 id="quick-view-title" className="mt-2 font-display text-3xl font-semibold text-[#402820]">
              {product.name}
            </h2>
            <p className="mt-3 text-2xl font-semibold text-[#402820]">₹{finalPrice}</p>
            {product.description && (
              <p className="mt-5 line-clamp-4 text-sm leading-6 text-[#402820]/65">{product.description}</p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#8e1b32]/10 bg-white p-3">
                <HiOutlineHeart size={18} className="text-[#8e1b32]" />
                <p className="mt-2 text-xs font-semibold text-[#402820]">Made personal</p>
              </div>
              <div className="rounded-2xl border border-[#166534]/10 bg-white p-3">
                <HiOutlineSparkles size={18} className="text-[#166534]" />
                <p className="mt-2 text-xs font-semibold text-[#402820]">Beautifully wrapped</p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {!isPersonalizable && (
                <button
                  type="button"
                  onClick={() => onAddToBag(product)}
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-[#8e1b32] to-[#166534] px-5 py-3 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5"
                >
                  Add to gift bag
                </button>
              )}
              <Link
                to={`/products/${product.slug}`}
                onClick={onClose}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#402820]/15 bg-white px-5 py-3 text-sm font-semibold text-[#402820] transition-all hover:border-[#8e1b32]/30 hover:text-[#8e1b32]"
              >
                {isPersonalizable ? 'Personalize this gift' : 'View details'}
                <HiOutlineArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
