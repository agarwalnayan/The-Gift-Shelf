import { useLocation, useNavigate } from 'react-router-dom';
import { HiOutlineCheck, HiOutlineShoppingBag, HiOutlineArrowRight, HiOutlineHeart, HiOutlineSparkles } from 'react-icons/hi2';

const OrderSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, accountCreated } = location.state || {};

  const orderNumber = orderId ? orderId.toString().slice(-8).toUpperCase() : 'Unknown';

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#12372a] via-[#166534] to-[#b21f36] px-4 py-12">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-[#f8dba0]/20 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-[#ec4899]/25 blur-3xl" />
        <HiOutlineHeart className="absolute right-[12%] top-16 h-8 w-8 animate-pulse text-pink-100/25" />
        <HiOutlineSparkles className="absolute left-[10%] top-28 h-7 w-7 animate-pulse text-amber-100/25" />
      </div>
      <div className="relative mx-auto max-w-2xl">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white shadow-[0_20px_60px_-20px_rgba(0,0,0,.6)] backdrop-blur">
            <HiOutlineCheck size={40} />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-pink-100/75">Made with care</p>
          <h1 className="mb-2 mt-2 text-3xl font-bold text-white">Your special gift is on its way</h1>
          <p className="text-white/70">Thank you for choosing something thoughtful.</p>
        </div>

        {/* Order Details Card */}
        <div className="mb-6 rounded-[1.75rem] border border-white/20 bg-white/95 p-6 shadow-[0_25px_70px_-35px_rgba(0,0,0,.6)] backdrop-blur">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <span className="text-gray-600">Order ID</span>
              <span className="font-mono font-semibold text-gray-900">#{orderNumber}</span>
            </div>

            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <span className="text-gray-600">Payment Status</span>
              <span className="flex items-center gap-2 text-green-600 font-medium">
                <HiOutlineCheck size={18} />
                Paid via Google Pay
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">Order Status</span>
              <span className="text-blue-600 font-medium">Confirmed</span>
            </div>
          </div>
        </div>

        {/* Account Creation Message */}
        {accountCreated && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
            <div className="flex items-start gap-3">
              <HiOutlineCheck size={24} className="text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">TGS Account Created</h3>
                <p className="text-sm text-blue-700 mb-3">
                  Your account has been created successfully. You can now log in to track your orders and manage your account.
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Login to Your Account
                  <HiOutlineArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Next Steps */}
        <div className="mb-6 rounded-[1.75rem] border border-white/20 bg-white/95 p-6 shadow-[0_25px_70px_-35px_rgba(0,0,0,.6)] backdrop-blur">
          <h3 className="font-semibold text-gray-900 mb-4">What's Next?</h3>
          <ul className="space-y-3 text-gray-600">
            <li className="flex items-start gap-3">
              <HiOutlineCheck size={20} className="text-green-600 mt-0.5" />
              <span>You'll receive an order confirmation email shortly</span>
            </li>
            <li className="flex items-start gap-3">
              <HiOutlineCheck size={20} className="text-green-600 mt-0.5" />
              <span>We'll prepare your order and ship it as soon as possible</span>
            </li>
            <li className="flex items-start gap-3">
              <HiOutlineCheck size={20} className="text-green-600 mt-0.5" />
              <span>You'll receive tracking information once your order ships</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#166534] to-[#b21f36] px-6 py-3 font-medium text-white transition-all hover:-translate-y-0.5"
          >
            <HiOutlineShoppingBag size={20} />
            Continue Shopping
          </button>
          {!accountCreated && (
            <button
              onClick={() => navigate('/login')}
              className="flex-1 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-medium text-white backdrop-blur transition-all hover:bg-white/20"
            >
              Login to Your Account
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
