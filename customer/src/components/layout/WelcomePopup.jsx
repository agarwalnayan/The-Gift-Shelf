import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineHeart, HiOutlineSparkles, HiXMark } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';

const SESSION_KEY = 'tgs_welcome_popup_shown';

// Admin-configurable welcome  popup. Shows after a configurable delay, and —
// when `showOncePerSession` is on — only once per browser session so it
// doesn't nag the customer on every page. Content and enabled/disabled
// state come from the shared MarketingContext (no extra network request).
// `firstName` is the only piece of this popup NOT sourced from Admin — it's
// the saved (or logged-in) name, used purely to greet the customer.
const WelcomePopup = ({ firstName }) => {
  const { welcomePopup, isLoading } = useMarketing();
  const [isVisible, setIsVisible] = useState(false);
  const titleId = useId();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (isLoading || !welcomePopup?.enabled) return undefined;

    if (welcomePopup.showOncePerSession && sessionStorage.getItem(SESSION_KEY)) {
      return undefined;
    }

    const delayMs = Math.max(0, (welcomePopup.delaySeconds ?? 2) * 1000);
    const timer = setTimeout(() => setIsVisible(true), delayMs);
    return () => clearTimeout(timer);
  }, [isLoading, welcomePopup]);

  useEffect(() => {
    if (!isVisible) return undefined;

    const previouslyFocused = document.activeElement;
    closeButtonRef.current?.focus();

    return () => {
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [isVisible]);

  const handleClose = () => {
    setIsVisible(false);
    if (welcomePopup?.showOncePerSession) {
      sessionStorage.setItem(SESSION_KEY, 'true');
    }
  };

  const handleDialogKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      handleClose();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusableElements = dialogRef.current?.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusableElements?.length) {
      event.preventDefault();
      dialogRef.current?.focus();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  };

  if (!isVisible || !welcomePopup?.enabled) return null;

  const isExternal = /^https?:\/\//.test(welcomePopup.ctaLink || '');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/[0.5] px-4" onKeyDown={handleDialogKeyDown}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={welcomePopup.title ? titleId : undefined}
        aria-label={welcomePopup.title ? undefined : 'Welcome'}
        tabIndex={-1}
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_90px_-35px_rgba(178,31,54,.65)]"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.9] text-charcoal/[0.7] hover:text-charcoal"
        >
          <HiXMark size={18} />
        </button>

        {welcomePopup.image?.url && (
          <div className="aspect-[16/9] w-full bg-primary-100">
            <img src={welcomePopup.image.url} alt="" className="h-full w-full object-cover" />
          </div>
        )}

        <div className="relative p-6 text-center">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#ec4899]/[0.1] blur-3xl" />
            <div className="absolute -bottom-20 left-0 h-40 w-40 rounded-full bg-[#166534]/[0.1] blur-3xl" />
            <HiOutlineHeart className="absolute right-8 top-5 h-5 w-5 animate-pulse text-[#b21f36]/[0.25]" />
            <HiOutlineSparkles className="absolute left-8 top-8 h-5 w-5 animate-pulse text-[#166534]/[0.25]" />
          </div>
          <div className="relative">
          {firstName && (
            <p className="mb-1 text-sm font-medium text-[#b21f36]">Hi {firstName} 👋</p>
          )}
          </div>
          {welcomePopup.title && (
            <h2 id={titleId} className="font-display text-xl font-semibold text-charcoal">{welcomePopup.title}</h2>
          )}
          {welcomePopup.description && <p className="mt-2 text-sm text-charcoal/[0.7]">{welcomePopup.description}</p>}

          {welcomePopup.ctaText && welcomePopup.ctaLink && (
            <div className="mt-5">
              {isExternal ? (
                <a href={welcomePopup.ctaLink} className="btn-primary inline-flex" target="_blank" rel="noreferrer">
                  {welcomePopup.ctaText}
                </a>
              ) : (
                <Link to={welcomePopup.ctaLink} className="btn-primary inline-flex" onClick={handleClose}>
                  {welcomePopup.ctaText}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomePopup;
