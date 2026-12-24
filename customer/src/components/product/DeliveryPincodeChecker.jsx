import { useState } from 'react';
import {
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineMagnifyingGlass,
  HiOutlineTruck,
} from 'react-icons/hi2';
import { checkPincodeDeliveryApi } from '../../api/addressApi.js';

const formatDate = (isoDate) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(isoDate));

const DeliveryPincodeChecker = ({ personalized = false }) => {
  const [pincode, setPincode] = useState('');
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (event) => {
    setPincode(event.target.value.replace(/\D/g, '').slice(0, 6));
    setStatus('idle');
    setResult(null);
    setErrorMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (pincode.length !== 6) {
      setStatus('error');
      setErrorMessage('Enter a valid 6-digit PIN code.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');
    setResult(null);

    try {
      const { data } = await checkPincodeDeliveryApi(pincode, personalized);
      const deliveryData = data?.data;

      if (!deliveryData?.delivery?.serviceable) {
        setStatus('error');
        setErrorMessage('Delivery is not available for this PIN code.');
        return;
      }

      setResult(deliveryData);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to check this PIN code. Please try again.'
      );
    }
  };

  return (
    <div className="border border-[#402820]/[0.12] bg-[#fffdf8] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-[#c9a35a]/[0.5] text-[#742029]">
          <HiOutlineTruck size={16} />
        </span>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2a1d17]">
            Check delivery to your PIN code
          </p>
          <p className="mt-1 text-[11.5px] leading-5 text-[#402820]/[0.55]">
            See the estimated delivery range before placing your order.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4">
        <label htmlFor="delivery-pincode" className="sr-only">
          6-digit PIN code
        </label>
        <div className="flex gap-2">
          <input
            id="delivery-pincode"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            value={pincode}
            onChange={handleChange}
            placeholder="6-digit PIN code"
            maxLength={6}
            aria-invalid={status === 'error'}
            aria-describedby="delivery-pincode-status"
            className="input-field min-w-0 flex-1"
          />
          <button
            type="submit"
            disabled={pincode.length !== 6 || status === 'loading'}
            aria-label={status === 'loading' ? 'Checking delivery' : 'Check delivery'}
            className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 border border-[#12372a] bg-[#12372a] px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#fffaf4] transition-colors hover:border-[#742029] hover:bg-[#742029] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <HiOutlineMagnifyingGlass size={15} />
            <span className="hidden sm:inline">{status === 'loading' ? 'Checking…' : 'Check'}</span>
          </button>
        </div>
      </form>

      <div id="delivery-pincode-status" aria-live="polite" className="mt-3">
        {status === 'error' && (
          <p className="flex items-start gap-2 text-[12.5px] text-red-600">
            <HiOutlineExclamationTriangle size={16} className="mt-0.5 shrink-0" />
            {errorMessage}
          </p>
        )}

        {status === 'success' && result && (
          <div className="border border-[#12372a]/[0.2] bg-[#f2f6f3] p-3 text-[12.5px] text-[#12372a]">
            <p className="flex items-center gap-2 font-semibold">
              <HiOutlineCheckCircle size={16} className="shrink-0" />
              Delivery available to {result.city}, {result.state}
            </p>
            <p className="mt-1.5 text-[#12372a]/[0.75]">
              Estimated delivery: {formatDate(result.delivery.estimatedFrom)} –{' '}
              {formatDate(result.delivery.estimatedTo)}
              {' '}({result.delivery.minDays}–{result.delivery.maxDays} business days)
            </p>
            {personalized && (
              <p className="mt-1 text-[11px] text-[#12372a]/[0.65]">
                Estimate includes extra production time for the personalized item.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryPincodeChecker;
