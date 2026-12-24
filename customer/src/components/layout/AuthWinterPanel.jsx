import { HiOutlineShieldCheck, HiOutlineSparkles } from 'react-icons/hi2';

/**
 * Editorial brand panel shown beside the sign-in / register form on desktop.
 * Deep pine stage, framed packaging photography, Fraunces display type with a
 * warm italic accent, and quiet gold arch linework.
 */
const AuthWinterPanel = ({ isCheckoutFlow }) => (
  <aside className="relative hidden min-h-[640px] overflow-hidden border border-[#f3d59b]/[0.2] bg-[#12372a] p-9 text-[#fffaf4] lg:flex lg:flex-col lg:justify-between lg:p-11">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#f3d59b]/[0.1]" />
      <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full border border-[#f3d59b]/[0.1]" />
      <div className="absolute -bottom-32 left-1/4 h-80 w-80 rounded-full border border-[#f3d59b]/[0.1]" />
    </div>

    <div className="relative">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d59b]">
          <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
          The Gift Shelf
        </span>
        <span className="border border-[#f3d59b]/[0.3] px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#f9edcf]/[0.85]">
          Keepsake Atelier
        </span>
      </div>

      <h2 className="mt-8 font-display text-[2.5rem] font-medium leading-[1.05] tracking-[-0.025em] text-[#fffaf4]">
        {isCheckoutFlow ? (
          <>
            Your gift is almost{' '}
            <em className="font-normal italic text-[#f3d59b]">on its way.</em>
          </>
        ) : (
          <>
            Thoughtful gifts,{' '}
            <em className="font-normal italic text-[#f3d59b]">wrapped with care.</em>
          </>
        )}
      </h2>
      <p className="mt-4 max-w-sm text-sm leading-6 text-white/[0.65]">
        {isCheckoutFlow
          ? 'Sign in to finish securely — your hand-picked gifts and gift note are safely saved.'
          : 'Save wishlists, keep addresses handy, and follow every personalised parcel from our studio to their doorstep.'}
      </p>
    </div>

    <figure className="relative my-8">
      <div className="border border-[#f3d59b]/[0.25] bg-[#fffaf4] p-2">
        <img
          src="/hero/slide-2-personalize.jpg"
          alt="A personalised leather journal gift set from The Gift Shelf"
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover"
        />
      </div>
      <figcaption className="mt-4 flex items-center justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#f3d59b]/[0.8]">
        <span>Hand-wrapped</span>
        <span aria-hidden="true">·</span>
        <span>Personalised</span>
        <span aria-hidden="true">·</span>
        <span>Delivered</span>
      </figcaption>
    </figure>

    <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.12] pt-5 text-[11px] text-white/[0.6]">
      <span className="inline-flex items-center gap-2">
        <HiOutlineSparkles size={14} className="text-[#e8bd67]" />
        Hand-personalised to order
      </span>
      <span className="inline-flex items-center gap-2">
        <HiOutlineShieldCheck size={14} className="text-[#e8bd67]" />
        Secure checkout
      </span>
    </div>
  </aside>
);

export default AuthWinterPanel;
