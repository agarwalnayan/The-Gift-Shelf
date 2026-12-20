import { HiOutlineGift, HiOutlineShieldCheck, HiOutlineSparkles } from 'react-icons/hi2';
import { LuxuryGiftShowcaseGraphic, OrnamentDropGraphic } from '../winter/FestiveSVGs.jsx';

const AuthWinterPanel = ({ isCheckoutFlow }) => (
  <div className="relative hidden min-h-[560px] overflow-hidden rounded-[2rem] border border-[#f3d59b]/25 bg-gradient-to-br from-[#0c241b] via-[#12372a] to-[#561321] p-10 text-[#fffaf4] shadow-[0_30px_80px_-35px_rgba(18,55,42,.75)] lg:flex lg:flex-col lg:justify-between">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#e8bd67]/16 blur-3xl" />
      <div className="absolute -bottom-20 left-1/4 h-72 w-72 rounded-full bg-[#8e1b32]/25 blur-3xl" />
      <OrnamentDropGraphic className="absolute right-10 top-0 h-16 w-9 opacity-80" />
    </div>

    <div className="relative">
      <span className="inline-flex items-center gap-2 rounded-full border border-[#f3d59b]/30 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f9edcf]">
        <HiOutlineGift size={14} className="text-[#e8bd67]" />
        The Gift Shelf
      </span>
      <h2 className="mt-6 font-display text-4xl font-semibold leading-tight text-[#fffaf4]">
        {isCheckoutFlow
          ? 'Your thoughtful gift is almost on its way.'
          : 'Welcome back to The Gift Shelf.'}
      </h2>
      <p className="mt-4 max-w-md text-sm leading-6 text-white/75">
        Save wishlists, access saved addresses, and track every personalized parcel from order to doorstep.
      </p>
    </div>

    <div className="relative my-2 flex items-center justify-center">
      <LuxuryGiftShowcaseGraphic className="w-72" />
    </div>

    <div className="relative grid grid-cols-3 gap-3">
      {[
        [HiOutlineSparkles, 'Personalized', 'Custom gift details'],
        [HiOutlineGift, 'Saved Bag', 'Never lose your picks'],
        [HiOutlineShieldCheck, 'Secure', 'Protected checkout'],
      ].map(([Icon, title, subtitle]) => (
        <div key={title} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
          <Icon size={16} className="text-[#e8bd67]" />
          <p className="mt-2 text-xs font-semibold">{title}</p>
          <p className="mt-0.5 text-[10px] text-white/60">{subtitle}</p>
        </div>
      ))}
    </div>
  </div>
);

export default AuthWinterPanel;
