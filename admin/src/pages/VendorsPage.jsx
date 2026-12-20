import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import { createVendorApi, getVendorsApi, updateVendorApi, updateVendorStatusApi } from '../api/vendorApi.js';

const emptyVendor = { name: '', contactName: '', phone: '', email: '', address: '', notes: '' };
const fieldClass = 'input-field';

const VendorsPage = () => {
  const [vendors, setVendors] = useState([]);
  const [form, setForm] = useState(emptyVendor);
  const [editingVendor, setEditingVendor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadVendors = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await getVendorsApi();
      setVendors(data.data.vendors || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load vendors');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const resetForm = () => {
    setForm(emptyVendor);
    setEditingVendor(null);
  };

  const submitVendor = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      if (editingVendor) {
        await updateVendorApi(editingVendor._id, form);
        toast.success('Vendor updated');
      } else {
        await createVendorApi(form);
        toast.success('Vendor added');
      }
      resetForm();
      await loadVendors();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save vendor');
    } finally {
      setIsSaving(false);
    }
  };

  const editVendor = (vendor) => {
    setEditingVendor(vendor);
    setForm({
      name: vendor.name || '',
      contactName: vendor.contactName || '',
      phone: vendor.phone || '',
      email: vendor.email || '',
      address: vendor.address || '',
      notes: vendor.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleStatus = async (vendor) => {
    try {
      await updateVendorStatusApi(vendor._id, !vendor.isActive);
      setVendors((current) => current.map((item) => (
        item._id === vendor._id ? { ...item, isActive: !vendor.isActive } : item
      )));
      toast.success(vendor.isActive ? 'Vendor deactivated' : 'Vendor activated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update vendor status');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Vendors" description="Manage suppliers and link them to orders to track purchase costs and payments." />

      <form onSubmit={submitVendor} className="card space-y-4">
        <h2 className="font-semibold text-ink">{editingVendor ? 'Edit vendor' : 'Add vendor'}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['name', 'Vendor name', true],
            ['contactName', 'Contact person'],
            ['phone', 'Phone'],
            ['email', 'Email', false, 'email'],
            ['address', 'Address'],
          ].map(([key, label, required = false, type = 'text']) => (
            <label key={key} className="block space-y-1.5 text-sm font-medium text-ink/80">
              <span>{label}</span>
              <input
                required={required}
                type={type}
                maxLength={key === 'address' ? 500 : 254}
                className={fieldClass}
                value={form[key]}
                onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
              />
            </label>
          ))}
          <label className="block space-y-1.5 text-sm font-medium text-ink/80 sm:col-span-2 lg:col-span-1">
            <span>Internal notes</span>
            <textarea
              rows={2}
              maxLength={1000}
              className={fieldClass}
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" isLoading={isSaving}>{editingVendor ? 'Save changes' : 'Add vendor'}</Button>
          {editingVendor && <Button type="button" variant="secondary" onClick={resetForm}>Cancel edit</Button>}
        </div>
      </form>

      <section className="card overflow-hidden p-0">
        <div className="border-b border-ink/10 p-5">
          <h2 className="font-semibold text-ink">Vendor directory</h2>
          <p className="mt-1 text-sm text-ink/55">Inactive vendors remain on historical orders but cannot be assigned to new ones.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base min-w-[760px]">
            <thead><tr><th>Vendor</th><th>Contact</th><th>Phone</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {vendors.map((vendor) => (
                <tr key={vendor._id}>
                  <td className="font-medium">{vendor.name}</td>
                  <td>{vendor.contactName || '-'}</td>
                  <td>{vendor.phone || '-'}</td>
                  <td>{vendor.email || '-'}</td>
                  <td><span className={vendor.isActive ? 'text-green-700' : 'text-ink/45'}>{vendor.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <Button type="button" variant="secondary" onClick={() => editVendor(vendor)}>Edit</Button>
                      <Button type="button" variant="secondary" onClick={() => toggleStatus(vendor)}>
                        {vendor.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && vendors.length === 0 && <p className="p-8 text-center text-sm text-ink/50">No vendors yet. Add your first vendor above.</p>}
          {isLoading && <p className="p-8 text-center text-sm text-ink/50">Loading vendors...</p>}
        </div>
      </section>
    </div>
  );
};

export default VendorsPage;
