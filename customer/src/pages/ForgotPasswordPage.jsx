import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { forgotPasswordApi } from '../api/authApi.js';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await forgotPasswordApi(email);
      setIsSubmitted(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="container-tgs flex justify-center">
        <div className="w-full max-w-md border border-[#402820]/[0.12] bg-[#fffdf8] p-6 sm:p-9">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#742029]">
              Account Recovery
            </p>
          </div>
          <h1 className="mt-4 font-display text-[2.1rem] font-medium leading-[1.05] tracking-[-0.025em] text-[#2a1d17]">
            Reset your <em className="font-normal italic text-[#742029]">password.</em>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#402820]/[0.65]">
            Enter your email and we'll send you a link to reset your password.
          </p>

          {isSubmitted ? (
            <div className="mt-7 border border-[#166534]/[0.2] bg-[#f2f6f3] px-4 py-4 text-sm leading-relaxed text-[#14552d]">
              If an account with that email exists, we've sent a password reset link to <strong>{email}</strong>.
              It expires in 1 hour.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" isLoading={isLoading} className="w-full py-3.5">
                Send Reset Link
              </Button>
            </form>
          )}

          <p className="mt-7 text-center text-sm text-[#402820]/[0.6]">
            <Link to="/login" className="font-semibold text-[#742029] underline-offset-4 hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
