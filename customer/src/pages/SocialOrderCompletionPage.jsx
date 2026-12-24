import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HiOutlineCheck, HiOutlineShoppingBag, HiOutlineMapPin, HiOutlineUser, HiOutlinePencil } from 'react-icons/hi2';
import { getPublicOrderRequestApi, completeOrderRequestApi } from '../api/orderRequestApi.js';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import CustomizationEditModal from '../components/customization/CustomizationEditModal.jsx';

const SocialOrderCompletionPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderRequest, setOrderRequest] = useState(null);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    giftMessage: '',
    orderNotes: '',
    createAccount: false,
    password: '',
    confirmPassword: '',
  });

  const [isCustomizationModalOpen, setIsCustomizationModalOpen] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState(null);
  const [updatedCustomizations, setUpdatedCustomizations] = useState([]);

  useEffect(() => {
    loadOrderRequest();
  }, [token]);

  const loadOrderRequest = async () => {
    setIsLoading(true);
    try {
      const { data } = await getPublicOrderRequestApi(token);
      setOrderRequest(data.orderRequest);
    } catch (error) {
      const errorMessage = error.response?.data?.message || '';
      if (errorMessage.includes('expired') || errorMessage.includes('invalid')) {
        setError('This order link is invalid or has expired. Please contact The Gift Shelf.');
      } else if (errorMessage.includes('completed')) {
        setError('This order has already been confirmed.');
      } else {
        setError('We couldn\'t load your order right now. Please try again or contact The Gift Shelf.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prevent duplicate submission
    if (isSubmitting) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      const submissionData = {
        ...formData,
        updatedCustomizations,
      };
      
      // Remove password fields if not creating account
      if (!formData.createAccount) {
        delete submissionData.password;
        delete submissionData.confirmPassword;
      }
      
      const { data } = await completeOrderRequestApi(token, submissionData);
      toast.success('Order completed successfully!');
      
      // Redirect based on account creation
      if (data.data.accountCreated) {
        // Redirect to login with email pre-filled
        navigate('/login', { state: { email: formData.email, accountCreated: true } });
      } else {
        // Redirect to order success page for guest orders
        navigate(`/order-success/${data.data.order._id}`, { state: { accountCreated: false } });
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || '';
      if (error.response?.status === 409) {
        toast.error('An account already exists with this email. Please log in or use another email.');
      } else if (errorMessage.includes('completed')) {
        toast.error('This order has already been confirmed.');
      } else if (errorMessage.includes('expired') || errorMessage.includes('invalid')) {
        toast.error('This order link is invalid or has expired. Please contact The Gift Shelf.');
      } else if (errorMessage.includes('customization') || errorMessage.includes('validation')) {
        toast.error('Please check your customization details.');
      } else if (errorMessage.includes('available')) {
        toast.error('This item is currently unavailable. Please contact The Gift Shelf.');
      } else {
        toast.error('We couldn\'t complete your order right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSaveCustomizations = (customizations) => {
    // Store customizations with item index
    setUpdatedCustomizations(prev => {
      const newCustomizations = [...prev];
      // Remove any existing customization for this item
      const filtered = newCustomizations.filter(c => c.itemIndex !== editingItemIndex);
      // Add new customizations with item index
      customizations.forEach(c => {
        filtered.push({ ...c, itemIndex: editingItemIndex });
      });
      return filtered;
    });
    
    // Update orderRequest items with new customizations for display
    setOrderRequest(prev => ({
      ...prev,
      items: prev.items.map((item, index) => {
        if (index === editingItemIndex) {
          return {
            ...item,
            customizations: customizations,
          };
        }
        return item;
      }),
    }));
  };

  if (isLoading) {
    return <Loader fullScreen />;
  }

  if (error || !orderRequest) {
    return (
      <div className="container-tgs flex min-h-[60vh] items-center justify-center px-4">
        <EmptyState
          title="Order request not found"
          description={error || 'This order request link is invalid or has expired.'}
        />
      </div>
    );
  }

  const totalItems = orderRequest.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#fbf7f1] px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-9 border-b border-[#402820]/[0.12] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#742029]">The Gift Shelf</p>
          <h1 className="mt-3 font-display text-[2.2rem] font-medium leading-[1.05] tracking-[-0.025em] text-[#2a1d17] sm:text-[2.7rem]">
            Confirm your <em className="font-normal italic text-[#742029]">thoughtful order.</em>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#402820]/[0.65]">
            Your order has already been arranged with our team. Please confirm your details below.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Order Summary */}
            <div className="border border-[#402820]/[0.12] bg-[#fffdf8] p-5 sm:p-6 lg:order-first">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <HiOutlineShoppingBag size={18} className="text-[#742029]" />
                  <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Order summary</h2>
                </div>
              </div>

              <div className="space-y-4">
                {orderRequest.items.map((item, index) => (
                  <div key={index} className="flex gap-3 border-b border-[#402820]/[0.1] pb-4 last:border-0 last:pb-0 sm:gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-14 shrink-0 border border-[#402820]/[0.1] bg-[#f1e7da] object-cover sm:h-20 sm:w-16"
                    />
                    <div className="flex-1">
                      <h3 className="font-display text-[16px] font-medium leading-snug text-[#2a1d17]">{item.name}</h3>
                      {item.variantSku && (
                        <p className="mt-0.5 text-[11.5px] text-[#402820]/[0.55]">Variant: {item.variantSku}</p>
                      )}
                      {item.customizations?.length > 0 && (
                        <p className="mt-1 text-[11.5px] text-[#402820]/[0.55]">
                          {item.customizations.map(c => `${c.label}: ${c.value}`).join(', ')}
                        </p>
                      )}
                      <div className="flex justify-between mt-2">
                        <span className="text-[12px] text-[#402820]/[0.6]">Qty: {item.quantity}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[13.5px] font-semibold tabular-nums text-[#2a1d17]">₹{item.price * item.quantity}</span>
                          {item.customizations?.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItemIndex(index);
                                setIsCustomizationModalOpen(true);
                              }}
                              className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#742029] hover:text-[#12372a]"
                            >
                              <HiOutlinePencil size={14} />
                              Edit
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-2 border-t border-[#402820]/[0.1] pt-4 text-[13px]">
                <div className="flex justify-between text-[#402820]/[0.65]">
                  <span>Subtotal ({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
                  <span>₹{orderRequest.agreedPrice - (orderRequest.discount || 0)}</span>
                </div>
                {orderRequest.discount > 0 && (
                  <div className="flex justify-between text-[#166534]">
                    <span>Discount</span>
                    <span>-₹{orderRequest.discount}</span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-[#402820]/[0.1] pt-3 text-[#2a1d17]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Total</span>
                  <span className="font-display text-[24px] font-semibold tabular-nums">₹{orderRequest.agreedPrice}</span>
                </div>
              </div>

              {/* Payment Status */}
              <div className="mt-6 border border-[#166534]/[0.25] bg-[#f2f6f3] p-4">
                <div className="flex items-center gap-2 text-[#14552d]">
                  <HiOutlineCheck size={18} />
                  <span className="text-[13px] font-semibold">Payment already received</span>
                </div>
                <p className="mt-1 text-[12px] text-[#14552d]/[0.8]">Paid via Google Pay</p>
              </div>
            </div>

            {/* Customer Information Form */}
            <div className="space-y-6">
              {/* Personal Information */}
              <div className="border border-[#402820]/[0.12] bg-[#fffdf8] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2 border-b border-[#402820]/[0.1] pb-3">
                  <HiOutlineUser size={18} className="text-[#742029]" />
                  <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Personal information</h2>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Full Name *"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    required
                  />
                  <Input
                    label="Phone Number *"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="10-digit phone number"
                    required
                  />
                  <Input
                    label="Email *"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="your@email.com"
                    required
                  />

                  {/* Account Creation Option */}
                  <div className="border-t border-[#402820]/[0.1] pt-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        name="createAccount"
                        checked={formData.createAccount}
                        onChange={handleInputChange}
                        className="mt-0.5 h-4 w-4 accent-[#12372a]"
                      />
                      <div>
                        <span className="text-[13.5px] font-medium text-[#2a1d17]">Create a TGS account</span>
                        <p className="mt-1 text-[12px] text-[#402820]/[0.55]">Save your details and track your future orders with TGS</p>
                      </div>
                    </label>

                    {formData.createAccount && (
                      <div className="mt-4 space-y-3">
                        <Input
                          label="Password *"
                          name="password"
                          type="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="Min 8 characters"
                          required
                        />
                        <Input
                          label="Confirm Password *"
                          name="confirmPassword"
                          type="password"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          placeholder="Re-enter password"
                          required
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="border border-[#402820]/[0.12] bg-[#fffdf8] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2 border-b border-[#402820]/[0.1] pb-3">
                  <HiOutlineMapPin size={18} className="text-[#742029]" />
                  <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Shipping address</h2>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Address Line 1 *"
                    name="line1"
                    value={formData.line1}
                    onChange={handleInputChange}
                    placeholder="Street address, building, etc."
                    required
                  />
                  <Input
                    label="Address Line 2 (Optional)"
                    name="line2"
                    value={formData.line2}
                    onChange={handleInputChange}
                    placeholder="Apartment, suite, etc."
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="City *"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="City"
                      required
                    />
                    <Input
                      label="State *"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="State"
                      required
                    />
                  </div>
                  <Input
                    label="PIN Code *"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    placeholder="6-digit PIN code"
                    required
                  />
                  <Input
                    label="Country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    disabled
                  />
                </div>
              </div>

              {/* Optional Messages */}
              <div className="border border-[#402820]/[0.12] bg-[#fffdf8] p-5 sm:p-6">
                <div className="mb-4 border-b border-[#402820]/[0.1] pb-3">
                  <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#2a1d17]">Additional details</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.6]">
                      Gift message (optional)
                    </label>
                    <textarea
                      name="giftMessage"
                      value={formData.giftMessage}
                      onChange={handleInputChange}
                      placeholder="Add a gift message..."
                      rows={2}
                      maxLength={300}
                      className="input-field w-full resize-none text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.6]">
                      Order notes (optional)
                    </label>
                    <textarea
                      name="orderNotes"
                      value={formData.orderNotes}
                      onChange={handleInputChange}
                      placeholder="Any special instructions..."
                      rows={2}
                      maxLength={300}
                      className="input-field w-full resize-none text-[13.5px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="sticky bottom-0 -mx-4 flex justify-center border-t border-[#402820]/[0.12] bg-[#fbf7f1]/[0.95] px-4 py-4 backdrop-blur-sm sm:static sm:mx-0 sm:mt-6 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
            <Button
              type="submit"
              isLoading={isSubmitting}
              disabled={isSubmitting}
              className="w-full max-w-md"
              size="lg"
            >
              Confirm my order
            </Button>
          </div>
        </form>
      </div>

      {/* Customization Edit Modal */}
      {orderRequest && editingItemIndex !== null && (
        <CustomizationEditModal
          isOpen={isCustomizationModalOpen}
          onClose={() => {
            setIsCustomizationModalOpen(false);
            setEditingItemIndex(null);
          }}
          customizationOptions={orderRequest.items[editingItemIndex]?.product?.customizationOptions || []}
          currentCustomizations={orderRequest.items[editingItemIndex].customizations || []}
          onSave={handleSaveCustomizations}
        />
      )}
    </div>
  );
};

export default SocialOrderCompletionPage;
