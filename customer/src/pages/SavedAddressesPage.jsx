import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { deleteAddressApi } from '../api/authApi.js';
import AddressCard from '../components/checkout/AddressCard.jsx';
import AddressFormModal from '../components/checkout/AddressFormModal.jsx';
import { HiOutlinePlus } from 'react-icons/hi2';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

const SavedAddressesPage = () => {
  const { user, setUser } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const addresses = useMemo(() => user?.addresses || [], [user?.addresses]);

  const handleAddAddress = () => {
    setEditingAddress(null);
    setShowModal(true);
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setShowModal(true);
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;

    try {
      await deleteAddressApi(addressId);
      setUser((prev) => ({
        ...prev,
        addresses: (prev?.addresses || []).filter((addr) => addr._id !== addressId)
      }));
    } catch (error) {
      console.error('Error deleting address:', error);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingAddress(null);
  };

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="page-eyebrow">Delivery details</p>
          <h1 className="page-title">
            Saved <em className="font-normal italic text-[#742029]">addresses.</em>
          </h1>
          <p className="page-lead">Manage where your gifts are delivered.</p>
        </div>
        {addresses.length > 0 && (
          <button type="button" onClick={handleAddAddress} className="btn-secondary shrink-0">
            <HiOutlinePlus size={15} />
            Add address
          </button>
        )}
      </header>

      {addresses.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            title="No saved addresses yet"
            description="Add your first delivery address so gifting is even quicker next time."
            action={<Button onClick={handleAddAddress}>Add address</Button>}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addresses.map((address) => (
            <AddressCard
              key={address._id}
              address={address}
              isSelected={false}
              onSelect={() => {}}
              onEdit={handleEditAddress}
              onDelete={handleDeleteAddress}
            />
          ))}
        </div>
      )}

      {showModal && (
        <AddressFormModal
          isOpen={showModal}
          onClose={handleModalClose}
          address={editingAddress}
          onSaved={(updatedAddresses) => {
            setUser((prev) => ({ ...prev, addresses: updatedAddresses }));
            handleModalClose();
          }}
        />
      )}
    </div>
  );
};

export default SavedAddressesPage;
