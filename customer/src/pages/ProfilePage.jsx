import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { updateProfileApi, changePasswordApi } from '../api/authApi.js';

const modalShell =
  'fixed inset-0 z-[60] flex items-end justify-center bg-[#1a110d]/[0.55] p-0 sm:items-center sm:p-4';
const modalCard =
  'w-full max-w-md overflow-y-auto border border-[#402820]/[0.15] bg-[#fffdf8] p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.6)] sm:p-8';
const modalLabel = 'text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#742029]';

const EditProfileModal = ({ isOpen, onClose, user, onSaved }) => {
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const { data } = await updateProfileApi(form);
      onSaved(data.data.user);
      toast.success('Profile updated');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={modalShell}>
      <div className={modalCard}>
        <div className="mb-5 border-b border-[#402820]/[0.1] pb-4">
          <p className={modalLabel}>Your details</p>
          <h3 className="mt-1 font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Edit profile</h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
          />
          <div className="flex justify-end gap-3 border-t border-[#402820]/[0.1] pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (form.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long');
      return;
    }

    setIsSaving(true);
    try {
      await changePasswordApi({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed successfully');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={modalShell}>
      <div className={modalCard}>
        <div className="mb-5 border-b border-[#402820]/[0.1] pb-4">
          <p className={modalLabel}>Account security</p>
          <h3 className="mt-1 font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Change password</h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={form.currentPassword}
            onChange={(e) => setForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
            required
          />
          <Input
            label="New Password"
            type="password"
            value={form.newPassword}
            onChange={(e) => setForm((prev) => ({ ...prev, newPassword: e.target.value }))}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={form.confirmPassword}
            onChange={(e) => setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
            required
          />
          <div className="flex justify-end gap-3 border-t border-[#402820]/[0.1] pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Update password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const joinedDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : 'Unknown';

  const detailRows = [
    { label: 'Email', value: user?.email },
    ...(user?.phone ? [{ label: 'Phone', value: user.phone }] : []),
    { label: 'Member since', value: joinedDate },
  ];

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner">
        <p className="page-eyebrow">Your details</p>
        <h1 className="page-title">
          Your <em className="font-normal italic text-[#742029]">profile.</em>
        </h1>
        <p className="page-lead">Manage your account details and password.</p>
      </header>

      <div className="max-w-2xl">
        <div className="surface-card p-6 sm:p-8">
          <div className="flex items-center gap-5 border-b border-[#402820]/[0.1] pb-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#c9a35a]/[0.45] bg-[#fbf5ea] font-display text-[26px] font-medium text-[#742029]">
              {(user?.name || 'G').trim().charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-[24px] font-medium tracking-[-0.01em] text-[#2a1d17]">{user?.name}</h2>
              <p className="mt-1 text-[12.5px] text-[#402820]/[0.55]">Member since {joinedDate}</p>
            </div>
          </div>

          <dl className="divide-y divide-[#402820]/[0.08]">
            {detailRows.map((row) => (
              <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.45]">{row.label}</dt>
                <dd className="break-words text-[14px] text-[#2a1d17]">{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-col gap-3 border-t border-[#402820]/[0.1] pt-6 sm:flex-row">
            <button type="button" onClick={() => setIsEditOpen(true)} className="btn-secondary flex-1">
              Edit profile
            </button>
            <button type="button" onClick={() => setIsPasswordOpen(true)} className="btn-secondary flex-1">
              Change password
            </button>
          </div>
        </div>
      </div>

      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        user={user}
        onSaved={setUser}
      />
      <ChangePasswordModal isOpen={isPasswordOpen} onClose={() => setIsPasswordOpen(false)} />
    </div>
  );
};

export default ProfilePage;
