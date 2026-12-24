import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineCheck, HiOutlineShieldCheck } from 'react-icons/hi2';

const COOKIE_CONSENT_KEY = 'tgs_cookie_consent';

/**
 * Quiet, non-blocking cookie notice pinned to the bottom corner on desktop
 * and just above the mobile nav on small screens. Never covers the hero.
 */
const CookieConsent = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!consent) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  const saveConsent = (choice) => {
    try {
      localStorage.setItem(
        COOKIE_CONSENT_KEY,
        JSON.stringify({ accepted: choice === 'all', essentialOnly: choice !== 'all', choice, at: Date.now() })
      );
    } catch {
      // storage unavailable — ignore
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="animate-fade-in fixed inset-x-3 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-[60] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[368px]"
    >
      <div className="border border-[#402820]/[0.15] bg-[#fffdf8] p-4 shadow-[0_22px_55px_-30px_rgba(42,29,23,0.55)] sm:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c9a35a]/[0.5] text-[#8e1b32]">
            <HiOutlineShieldCheck size={15} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[17px] font-semibold leading-none text-[#2a1d17]">
              We use cookies
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#402820]/[0.6]">
              Essential cookies keep your session and gift bag secure. Read our{' '}
              <Link to="/privacy-policy" className="text-[#742029] underline underline-offset-2 hover:text-[#12372a]">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => saveConsent('all')}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#12372a] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#fffaf4] transition-colors hover:bg-[#742029]"
          >
            <HiOutlineCheck size={13} />
            Accept
          </button>
          <button
            type="button"
            onClick={() => saveConsent('essential')}
            className="inline-flex flex-1 items-center justify-center rounded-[2px] border border-[#402820]/[0.2] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.7] transition-colors hover:border-[#402820]/[0.45] hover:text-[#2a1d17]"
          >
            Essential only
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
