import { useEffect, useState } from 'react';
import { HiXMark } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import Input from '../common/Input.jsx';
import PincodeInput from '../common/PincodeInput.jsx';
import Button from '../common/Button.jsx';
import { addAddressApi, updateAddressApi } from '../../api/authApi.js';

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

const AddressFormModal = ({ isOpen, address, onClose, onSaved }) => {
  const [form, setForm] = useState(emptyAddress);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setForm(address ? { ...emptyAddress, ...address } : emptyAddress);
  }, [isOpen, address]);

  if (!isOpen) return null;

  const handleChange = (field) => (event) => {
    const value = field === 'isDefault' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const { data } = address
        ? await updateAddressApi(address._id, form)
        : await addAddressApi(form);
      toast.success(address ? 'Address updated' : 'Address added');
      onSaved?.(data.data.addresses);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save address');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#1d1410]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border border-[#402820]/10 bg-[#fffaf4] p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.6)] sm:rounded-[2rem] sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e1b32]">
              Delivery details
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#2a1d17]">
              {address ? 'Edit Address' : 'Add New Address'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#402820]/50 transition-colors hover:bg-[#402820]/5 hover:text-[#2a1d17]"
            aria-label="Close"
          >
            <HiXMark size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Label" value={form.label} onChange={handleChange('label')} placeholder="Home / Work" />
            <Input label="Full Name" value={form.fullName} onChange={handleChange('fullName')} required />
          </div>
          <Input label="Phone" value={form.phone} onChange={handleChange('phone')} required />
          <Input label="Address Line 1" value={form.line1} onChange={handleChange('line1')} required />
          <Input label="Address Line 2 (optional)" value={form.line2} onChange={handleChange('line2')} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="City" value={form.city} onChange={handleChange('city')} required />
            <Input label="State" value={form.state} onChange={handleChange('state')} required />
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#402820]/60">
                Postal Code
              </label>
              <PincodeInput
                value={form.postalCode}
                onChange={(value) => setForm((prev) => ({ ...prev, postalCode: value }))}
                onCityStateFound={(locationData) => {
                  if (locationData) {
                    setForm((prev) => ({
                      ...prev,
                      city: locationData.city || prev.city,
                      state: locationData.state || prev.state,
                    }));
                  }
                }}
              />
            </div>
          </div>
          <Input label="Country" value={form.country} onChange={handleChange('country')} required />

          <label className="flex items-center gap-2 text-sm text-[#402820]/70">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={handleChange('isDefault')}
              className="accent-[#12372a]"
            />
            Set as default address
          </label>

          <div className="flex justify-end gap-3 border-t border-[#402820]/10 pt-5">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Save Address
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddressFormModal;
