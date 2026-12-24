import { HiOutlineTicket } from 'react-icons/hi2';
import EmptyState from '../components/common/EmptyState.jsx';

// NOTE: There is currently no customer-facing endpoint that returns a
// customer's available/used coupons (the only coupon route in the backend
// is admin/superadmin-only, and coupons aren't tracked per-customer yet).
// Wiring this page up to real data would require new backend work
// (a customer-scoped "my coupons" endpoint), which is out of scope for a
// hardcoded-content cleanup pass. Showing the honest empty state below
// instead of fabricated placeholder coupons until that backend work exists.
const CouponsPage = () => {
  const availableCoupons = [];
  const usedCoupons = [];

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner">
        <p className="page-eyebrow">Little extras</p>
        <h1 className="page-title">
          Your <em className="font-normal italic text-[#742029]">coupons.</em>
        </h1>
        <p className="page-lead">View available offers and the coupons you have used.</p>
      </header>

      <div className="space-y-10">
        <section>
          <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
            <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Available coupons</h2>
          </div>
          {availableCoupons.length === 0 ? (
            <div className="surface-card">
              <EmptyState
                illustration={
                  <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#c9a35a]/[0.45] bg-[#fbf5ea] text-[#742029]">
                    <HiOutlineTicket size={25} strokeWidth={1.4} />
                  </div>
                }
                title="No available coupons right now"
                description="Check back later for new offers, or apply a code at checkout."
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {availableCoupons.map((coupon, index) => (
                <div key={index} className="border border-[#c9a35a]/[0.4] bg-[#fbf5ea] p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center border border-[#c9a35a]/[0.5] text-[#742029]">
                      <HiOutlineTicket size={24} />
                    </div>
                    <span className="border border-[#166534]/[0.25] bg-[#f2f6f3] px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#166534]">
                      Active
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="font-display text-2xl font-medium text-[#2a1d17]">{coupon.code}</p>
                    <p className="mt-1 text-sm font-semibold text-[#742029]">{coupon.discount}</p>
                  </div>
                  <p className="mb-3 text-sm text-[#402820]/[0.65]">{coupon.description}</p>
                  <div className="flex items-center gap-1 text-xs text-[#402820]/[0.5]">{coupon.expiry}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
            <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Used coupons</h2>
          </div>
          {usedCoupons.length === 0 ? (
            <div className="surface-card">
              <EmptyState
                title="No used coupons yet"
                description="Coupons you've used will appear here."
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {usedCoupons.map((coupon, index) => (
                <div key={index} className="border border-[#402820]/[0.12] bg-[#fffdf8] p-6 opacity-60">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center border border-[#402820]/[0.15] text-[#402820]/[0.45]">
                      <HiOutlineTicket size={24} />
                    </div>
                    <span className="border border-[#402820]/[0.15] px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.55]">
                      Used
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="font-display text-2xl font-medium text-[#2a1d17]">{coupon.code}</p>
                    <p className="mt-1 text-sm font-semibold text-[#402820]/[0.6]">{coupon.discount}</p>
                  </div>
                  <p className="text-sm text-[#402820]/[0.6]">{coupon.description}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CouponsPage;
