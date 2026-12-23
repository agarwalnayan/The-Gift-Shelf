import { HiOutlineShieldCheck, HiOutlineSparkles } from 'react-icons/hi2';

/**
 * Editorial brand panel shown beside the sign-in / register form on desktop.
 * Mirrors the homepage hero: deep pine stage, framed packaging photography,
 * Fraunces display type with a warm italic accent, and restrained gold detail.
 */
const AuthWinterPanel = ({ isCheckoutFlow }) => (
  <aside className="relative hidden min-h-[640px] overflow-hidden rounded-[2.25rem] border border-[#f3d59b]/25 bg-gradient-to-br from-[#0b2019] via-[#123328] to-[#2b1518] p-9 text-[#fffaf4] shadow-[0_45px_100px_-50px_rgba(11,32,25,0.85)] lg:flex lg:flex-col lg:justify-between lg:p-11">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#e8bd67]/16 blur-3xl" />
      <div className="absolute -bottom-20 left-1/4 h-72 w-72 rounded-full bg-[#8e1b32]/25 blur-3xl" />
      <div className="absolute inset-x-12 -bottom-28 -top-16 rounded-t-full border border-[#f3d59b]/10" />
    </div>

    <div className="relative">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d59b]">
          <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
          The Gift Shelf
        </span>
        <span className="rounded-full border border-[#f3d59b]/30 bg-white/[0.06] px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#f9edcf]/85">
          Winter 2026
        </span>
      </div>

      <h2 className="mt-8 font-display text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#fffaf4]">
        {isCheckoutFlow ? (
          <>
            Your gift is almost{' '}
            <em className="font-medium italic text-[#f3d59b]">on its way.</em>
          </>
        ) : (
          <>
            Thoughtful gifts,{' '}
            <em className="font-medium italic text-[#f3d59b]">wrapped with care.</em>
          </>
        )}
      </h2>
      <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
        {isCheckoutFlow
          ? 'Sign in to finish securely — your hand-picked gifts and gift note are safely saved.'
          : 'Save wishlists, keep addresses handy, and follow every personalised parcel from our studio to their doorstep.'}
      </p>
    </div>

    <figure className="relative my-8">
      <div className="rounded-[1.5rem] bg-[#fffaf4] p-2 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.7)]">
        <img
          src="/hero/slide-3-secret-santa.jpg"
          alt="Hand-wrapped Christmas gift boxes from The Gift Shelf"
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full rounded-[1.1rem] object-cover"
        />
      </div>
      <figcaption className="mt-4 flex items-center justify-between gap-3 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#f3d59b]/80">
        <span>Hand-wrapped</span>
        <span aria-hidden="true">·</span>
        <span>Personalised</span>
        <span aria-hidden="true">·</span>
        <span>Delivered</span>
      </figcaption>
    </figure>

    <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-[11px] text-white/65">
      <span className="inline-flex items-center gap-2">
        <HiOutlineSparkles size={14} className="text-[#e8bd67]" />
        4.9/5 from 1,000+ gifters
      </span>
      <span className="inline-flex items-center gap-2">
        <HiOutlineShieldCheck size={14} className="text-[#e8bd67]" />
        Secure checkout
      </span>
    </div>
  </aside>
);

export default AuthWinterPanel;
