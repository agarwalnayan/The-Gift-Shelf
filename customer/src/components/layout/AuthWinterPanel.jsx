import { HiOutlineGift, HiOutlineHeart, HiOutlineSparkles } from 'react-icons/hi2';

const AuthWinterPanel = ({ isCheckoutFlow }) => (
  <div className="relative hidden min-h-[560px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#12372a] via-[#0f5138] to-[#b21f36] p-10 text-white shadow-[0_30px_80px_-35px_rgba(18,55,42,.75)] lg:flex lg:flex-col lg:justify-between">
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#f8dba0]/20 blur-3xl" />
      <div className="absolute -bottom-20 left-1/4 h-72 w-72 rounded-full bg-[#ec4899]/20 blur-3xl" />
      <HiOutlineHeart className="absolute right-10 top-10 h-7 w-7 animate-pulse text-pink-100/35" />
      <HiOutlineSparkles className="absolute bottom-28 right-16 h-8 w-8 animate-pulse text-amber-100/35" />
    </div>

    <div className="relative">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em]">
        <HiOutlineGift size={15} />
        A little winter magic
      </span>
      <h2 className="mt-6 font-display text-4xl font-semibold leading-tight">
        {isCheckoutFlow ? 'Your thoughtful gift is almost on its way.' : 'Welcome to a warmer kind of gifting.'}
      </h2>
      <p className="mt-4 max-w-md text-sm leading-6 text-white/75">
        Christmas wonder, Valentine warmth, and a beautifully personal experience—every step feels special.
      </p>
    </div>

    <div className="relative grid grid-cols-3 gap-3">
      {[
        ['Made personal', 'For someone special'],
        ['Wrapped with care', 'Ready to delight'],
        ['Delivered warmly', 'Right on time'],
      ].map(([title, subtitle]) => (
        <div key={title} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur">
          <p className="text-xs font-semibold">{title}</p>
          <p className="mt-1 text-[10px] text-white/55">{subtitle}</p>
        </div>
      ))}
    </div>
  </div>
);

export default AuthWinterPanel;
