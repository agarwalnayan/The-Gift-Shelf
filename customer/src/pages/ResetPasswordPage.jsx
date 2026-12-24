import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { resetPasswordApi } from '../api/authApi.js';
import { useAuth } from '../context/AuthContext.jsx';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await resetPasswordApi(token, form.password);
      localStorage.setItem('tgs_token', data.data.token);
      setUser(data.data.user);
      toast.success('Password reset successfully');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'This reset link is invalid or has expired');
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
            Set a new <em className="font-normal italic text-[#742029]">password.</em>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#402820]/[0.65]">
            Choose a new password for your account.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <Input
              label="New Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
              required
            />
            <Button type="submit" isLoading={isLoading} className="w-full py-3.5">
              Reset Password
            </Button>
          </form>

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

export default ResetPasswordPage;
