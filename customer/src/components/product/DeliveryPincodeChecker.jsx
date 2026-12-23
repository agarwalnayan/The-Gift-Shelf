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
    <div className="rounded-2xl border border-charcoal/10 bg-charcoal/[0.025] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          <HiOutlineTruck size={21} />
        </div>
        <div>
          <p className="font-semibold text-charcoal">Check delivery to your PIN code</p>
          <p className="mt-1 text-xs leading-5 text-charcoal/55">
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <HiOutlineMagnifyingGlass size={17} />
            <span className="hidden sm:inline">{status === 'loading' ? 'Checking…' : 'Check'}</span>
          </button>
        </div>
      </form>

      <div id="delivery-pincode-status" aria-live="polite" className="mt-3">
        {status === 'error' && (
          <p className="flex items-start gap-2 text-sm text-red-600">
            <HiOutlineExclamationTriangle size={18} className="mt-0.5 shrink-0" />
            {errorMessage}
          </p>
        )}

        {status === 'success' && result && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950">
            <p className="flex items-center gap-2 font-semibold">
              <HiOutlineCheckCircle size={18} className="shrink-0" />
              Delivery available to {result.city}, {result.state}
            </p>
            <p className="mt-1.5 text-emerald-900/75">
              Estimated delivery: {formatDate(result.delivery.estimatedFrom)} –{' '}
              {formatDate(result.delivery.estimatedTo)}
              {' '}({result.delivery.minDays}–{result.delivery.maxDays} business days)
            </p>
            {personalized && (
              <p className="mt-1 text-xs text-emerald-900/65">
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
