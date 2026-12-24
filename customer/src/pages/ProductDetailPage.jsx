import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HiChevronRight, HiOutlineMinus, HiOutlinePlus, HiOutlineCloudArrowUp, HiOutlineTruck, HiOutlineGiftTop, HiOutlineArrowUturnLeft, HiOutlineHeart, HiStar } from 'react-icons/hi2';
import { getProductBySlugApi, uploadCustomizationImageApi } from '../api/productApi.js';
import { toggleWishlistApi } from '../api/authApi.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/common/Loader.jsx';
import Button from '../components/common/Button.jsx';
import Accordion from '../components/common/Accordion.jsx';
import PromotionCard from '../components/product/PromotionCard.jsx';
import BadgeChip from '../components/product/BadgeChip.jsx';
import CrossSellProducts from '../components/cart/CrossSellProducts.jsx';
import PersonalizationPreview from '../components/product/PersonalizationPreview.jsx';
import DeliveryPincodeChecker from '../components/product/DeliveryPincodeChecker.jsx';
import { renderProductCardBenefit } from '../utils/promotionRenderer.js';
import { trackEcommerceEvent } from '../services/analytics.js';

const hasValue = (value) => {
  if (value === undefined || value === null) return false;
  if (value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addItem, cart } = useCart();
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantSku, setSelectedVariantSku] = useState('');
  const [customizationValues, setCustomizationValues] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [uploadingOptions, setUploadingOptions] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);

  const cartQuantity = useMemo(() => {
    if (!cart?.items) return 0;
    return cart.items.reduce((sum, item) => {
      if (item.product?._id === product?._id) return sum + item.quantity;
      return sum;
    }, 0);
  }, [cart, product]);

  const totalCartQuantity = useMemo(() => {
    if (!cart?.items) return 0;
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsLoading(true);
    setCustomizationValues({});
    setValidationErrors({});
    setSelectedVariantSku('');
    setActiveImage(0);
    setQuantity(1);
    getProductBySlugApi(slug)
      .then(({ data }) => {
        const productData = data.data.product;
        setProduct(productData);

        const firstActiveVariant = (productData.variants || []).find((variant) => variant.isActive !== false);
        setSelectedVariantSku(firstActiveVariant?.sku || '');

        trackEcommerceEvent('view_item', {
          currency: 'INR',
          value: productData.finalPrice ?? productData.price ?? 0,
          items: [{
            item_id: productData._id,
            item_name: productData.name,
            item_category: productData.category?.name,
            item_variant: firstActiveVariant?.sku,
            price: productData.finalPrice ?? productData.price ?? 0,
            quantity: 1
          }]
        });
      })
      .finally(() => setIsLoading(false));
  }, [slug]);

  const variants = useMemo(() => (product?.variants || []).filter((variant) => variant.isActive !== false), [product]);
  const customizationOptions = useMemo(() => {
    return (product?.customizationOptions || [])
      .filter((option) => option.isEnabled)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [product]);

  const activeVariant = useMemo(() => {
    return variants.find((variant) => variant.sku === selectedVariantSku) || null;
  }, [selectedVariantSku, variants]);

  const basePrice = product?.finalPrice ?? product?.price ?? 0;
  const displayPrice = activeVariant?.price ?? basePrice;
  const hasDiscount = (product?.discountPrice > 0 && product?.discountPrice < (product?.price ?? Infinity) && !activeVariant?.price);

  // Get highest priority promotion and badge
  const topPromotion = (product?.promotions || [])
    .filter(p => p.isActive !== false)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];

  const topBadge = (product?.badges || [])
    .filter(b => b.active)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];

  const customizationSurcharge = useMemo(() => {
    return customizationOptions.reduce((sum, option) => {
      const value = customizationValues[option.key];
      if (!hasValue(value)) return sum;
      return sum + (option.additionalPrice || 0);
    }, 0);
  }, [customizationOptions, customizationValues]);

  const estimatedUnitPrice = (displayPrice || 0) + customizationSurcharge;

  const updateCustomizationValue = (optionKey, value) => {
    setCustomizationValues((prev) => ({ ...prev, [optionKey]: value }));
    setValidationErrors((prev) => ({ ...prev, [optionKey]: undefined }));
  };

  const validateCustomizations = () => {
    const errors = {};

    customizationOptions.forEach((option) => {
      const value = customizationValues[option.key];
      const hasSelection = hasValue(value);

      if (option.isRequired && !hasSelection) {
        errors[option.key] = `${option.label} is required`;
        return;
      }

      if (!hasSelection) return;

      const validationRules = option.validation || {};

      if (['text_input', 'multi_text_input', 'gift_message', 'special_instructions'].includes(option.type)) {
        const values = Array.isArray(value) ? value : [value];
        values.forEach((text) => {
          if (typeof text !== 'string') return;
          if (validationRules.minLength && text.trim().length < validationRules.minLength) {
            errors[option.key] = `${option.label} must be at least ${validationRules.minLength} characters`;
          }
          if (validationRules.maxLength && text.trim().length > validationRules.maxLength) {
            errors[option.key] = `${option.label} cannot exceed ${validationRules.maxLength} characters`;
          }
        });

        if (option.type === 'multi_text_input') {
          const items = Array.isArray(value) ? value : [];
          if (validationRules.minSelections && items.length < validationRules.minSelections) {
            errors[option.key] = `${option.label} requires at least ${validationRules.minSelections} entries`;
          }
          if (validationRules.maxSelections && items.length > validationRules.maxSelections) {
            errors[option.key] = `${option.label} allows at most ${validationRules.maxSelections} entries`;
          }
        }
      }

      if (option.type === 'date_input' && value) {
        const parsedDate = new Date(value);
        if (Number.isNaN(parsedDate.getTime())) {
          errors[option.key] = `${option.label} must be a valid date`;
        }
      }

      if (option.type === 'multi_image_upload' && Array.isArray(value) && validationRules.minSelections) {
        if (value.length < validationRules.minSelections) {
          errors[option.key] = `${option.label} requires at least ${validationRules.minSelections} images`;
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddToCart = async () => {
    try {
      const isValid = validateCustomizations();
      if (!isValid) {
        toast.error('Please complete the required customization fields');
        return;
      }

      setIsAdding(true);

      const customizations = customizationOptions
        .map((option) => {
          const value = customizationValues[option.key];
          if (!hasValue(value)) return null;

          return {
            key: option.key,
            label: option.label,
            type: option.type,
            value,
            additionalPrice: option.additionalPrice || 0,
          };
        })
        .filter(Boolean);

      await addItem(product._id, quantity, {
        variantSku: selectedVariantSku || null,
        customizations,
        product,
      });

      trackEcommerceEvent('add_to_cart', {
        currency: 'INR',
        value: estimatedUnitPrice * quantity,
        items: [{
          item_id: product._id,
          item_name: product.name,
          item_category: product.category?.name,
          item_variant: selectedVariantSku || undefined,
          price: estimatedUnitPrice,
          quantity: quantity
        }]
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add item to cart');
    } finally {
      setIsAdding(false);
    }
  };

  const handleImageUpload = async (option, files) => {
    if (!files?.length) return;

    setUploadingOptions((prev) => ({ ...prev, [option.key]: true }));
    try {
      const uploadedUrls = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        const { data } = await uploadCustomizationImageApi(product._id, formData);
        uploadedUrls.push(data.data.url);
      }

      if (option.type === 'multi_image_upload') {
        updateCustomizationValue(option.key, uploadedUrls);
      } else {
        updateCustomizationValue(option.key, uploadedUrls[0] || '');
      }

      toast.success('Image uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed');
    } finally {
      setUploadingOptions((prev) => ({ ...prev, [option.key]: false }));
    }
  };

  const isWishlisted = Boolean(product) && (user?.wishlist || []).some(
    (id) => (typeof id === 'string' ? id : id?.toString()) === product._id
  );

  const handleWishlist = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      toast.error('Please sign in to save items');
      return;
    }
    if (isTogglingWishlist) return;

    setIsTogglingWishlist(true);
    try {
      const { data } = await toggleWishlistApi(product._id);
      setUser((prev) => ({ ...prev, wishlist: data.data.wishlist }));
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  if (isLoading) return <Loader fullScreen />;
  if (!product) return null;

  const ratingValue = Number(product.ratingsAverage ?? product.averageRating ?? product.rating ?? 0);
  const reviewCount = Number(product.ratingsCount ?? product.numReviews ?? product.reviewCount ?? 0);

  // Structured description sections built only from data already present on the product.
  const specRows = [
    product.category?.name && { label: 'Category', value: product.category.name },
    { label: 'Availability', value: 'Available to order' },
    variants.length > 0 && { label: 'Options available', value: `${variants.length}` },
  ].filter(Boolean);

  const variantAttributeRows = (activeVariant?.attributes || []).map((attribute) => ({
    label: attribute.name,
    value: attribute.value,
  }));

  const accordionItems = [
    {
      key: 'about',
      title: 'About this Gift',
      content: <p className="whitespace-pre-line">{product.description}</p>,
    },
    customizationOptions.length > 0 && {
      key: 'features',
      title: 'Features',
      content: (
        <ul className="list-disc space-y-1.5 pl-4">
          {product.category?.name && <li>Part of our {product.category.name} collection</li>}
          <li>{customizationOptions.length} personalization option{customizationOptions.length > 1 ? 's' : ''} available</li>
          {variants.length > 0 && <li>{variants.length} variant{variants.length > 1 ? 's' : ''} to choose from</li>}
          <li>Carefully packaged and quality checked before dispatch</li>
        </ul>
      ),
    },
    (specRows.length > 0 || variantAttributeRows.length > 0) && {
      key: 'specifications',
      title: 'Specifications',
      content: (
        <dl className="divide-y divide-charcoal/10">
          {[...specRows, ...variantAttributeRows].map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-2 first:pt-0">
              <dt className="text-charcoal/50">{row.label}</dt>
              <dd className="text-right font-medium text-charcoal">{row.value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      key: 'delivery',
      title: 'Delivery Information',
      content: (
        <div className="space-y-2">
          <p>Standard delivery typically takes 4–7 business days across India.</p>
          {customizationOptions.length > 0 && (
            <p>Personalized items are handcrafted to order, so please allow extra time for production before dispatch.</p>
          )}
          <p>You'll receive tracking details by email as soon as your order ships.</p>
        </div>
      ),
    },
    {
      key: 'returns',
      title: 'Replacement Policy',
      content: (
        <div className="space-y-2">
          <p>We do not accept returns. A replacement is available only for a manufacturing defect, damage, or an incorrect item.</p>
          <p>Contact us within 24 hours of delivery and share a complete 360-degree uncut opening video, starting before the package is opened and clearly showing the product.</p>
          <p>The uncut opening video is mandatory. Claims submitted without it are not eligible for replacement.</p>
          <p>Contact our support team to request a replacement claim review.</p>
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <div className="container-tgs page-shell">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 overflow-hidden text-[11px] font-medium uppercase tracking-[0.14em] text-[#402820]/45 sm:mb-8">
        <Link to="/" className="shrink-0 transition-colors hover:text-[#8e1b32]">Home</Link>
        <HiChevronRight size={12} className="shrink-0" />
        <Link to="/products" className="shrink-0 transition-colors hover:text-[#8e1b32]">Shop</Link>
        {product.category?.name && (
          <>
            <HiChevronRight size={12} className="shrink-0" />
            <Link to={`/products?category=${product.category._id}`} className="shrink-0 transition-colors hover:text-[#8e1b32]">
              {product.category.name}
            </Link>
          </>
        )}
        <HiChevronRight size={12} className="shrink-0" />
        <span className="truncate text-[#402820]/70">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 xl:gap-20">
        {/* Gallery */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-[2rem] border border-[#402820]/10 bg-white p-2 shadow-[0_30px_70px_-40px_rgba(42,29,23,0.5)] sm:p-3">
            <div className="overflow-hidden rounded-[1.55rem] bg-[#f4ede2]">
              <img
                key={activeImage}
                src={product.images[activeImage]?.url}
                alt={product.name}
                className="aspect-[4/5] w-full object-cover object-center sm:aspect-square lg:aspect-[4/5]"
              />
            </div>
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, index) => (
                <button
                  key={img.publicId || img.url}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1} of ${product.name}`}
                  aria-current={activeImage === index ? 'true' : undefined}
                  className={`h-20 w-[4.25rem] shrink-0 overflow-hidden rounded-2xl border-2 bg-white p-0.5 transition-all duration-300 ${
                    activeImage === index
                      ? 'border-[#8e1b32] shadow-[0_10px_22px_-14px_rgba(142,27,50,0.7)]'
                      : 'border-transparent opacity-75 hover:border-[#402820]/20 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={`${product.name} thumbnail ${index + 1}`} className="h-full w-full rounded-[0.85rem] object-cover object-center" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-col space-y-6">
          <div className="space-y-3.5">
            {product.category?.name && (
              <p className="page-eyebrow">{product.category.name}</p>
            )}
            <h1 className="font-display text-[1.85rem] font-semibold leading-[1.12] tracking-[-0.015em] text-[#2a1d17] sm:text-4xl lg:text-[2.6rem]">
              {product.name}
            </h1>

            {ratingValue > 0 && (
              <div className="flex items-center gap-2 text-sm text-[#d9a13b]">
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <HiStar key={index} size={15} className={index < Math.round(ratingValue) ? '' : 'text-[#c9a35a]/35'} />
                  ))}
                </span>
                <span className="text-xs font-medium text-[#402820]/55">
                  {ratingValue.toFixed(1)}{reviewCount > 0 ? ` · ${reviewCount} reviews` : ''}
                </span>
              </div>
            )}

            {product.shortDescription && !hasDiscount ? (
              <p className="max-w-lg text-[15px] leading-relaxed text-[#402820]/70">{product.shortDescription}</p>
            ) : null}

            {/* Badge Chip - shown if no promotion */}
            {topBadge && !topPromotion && <BadgeChip badge={topBadge} />}

            <div className="rounded-[1.5rem] border border-[#402820]/10 bg-white/80 p-5 shadow-[0_18px_45px_-36px_rgba(42,29,23,0.55)]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-display text-[1.9rem] font-semibold leading-none text-[#2a1d17]">
                  ₹{estimatedUnitPrice.toFixed(0)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base text-[#402820]/40 line-through">₹{product?.price ?? 0}</span>
                    {Math.round(((product.price - product.discountPrice) / product.price) * 100) > 0 && (
                      <span className="rounded-[4px] bg-[#8e1b32] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#fffaf4]">
                        Save {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                      </span>
                    )}
                  </>
                )}
                {customizationSurcharge > 0 && (
                  <span className="rounded-full bg-[#12372a]/10 px-2.5 py-1 text-xs font-medium text-[#12372a]">
                    incl. ₹{customizationSurcharge} personalisation
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#402820]/55">
                <span>Inclusive of all taxes</span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#c9a35a]" />
                <span>{customizationOptions.length > 0 ? 'Hand-personalised to order' : 'Ready to gift'}</span>
              </div>
              <button
                type="button"
                onClick={handleWishlist}
                disabled={isTogglingWishlist}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#402820]/15 px-3.5 py-1.5 text-xs font-semibold text-[#402820]/70 transition-colors hover:border-[#8e1b32]/40 hover:text-[#8e1b32] disabled:opacity-50"
              >
                <HiOutlineHeart size={15} className={isWishlisted ? 'fill-[#8e1b32] text-[#8e1b32]' : ''} />
                {isWishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
              </button>
            </div>

            {/* Promotion Card */}
            {topPromotion && <PromotionCard promotion={topPromotion} cartQuantity={totalCartQuantity} />}
          </div>

          {/* Variant selector */}
          {variants.length > 0 && (
            <div className="rounded-[1.5rem] border border-[#402820]/10 bg-white/80 p-5 sm:p-6">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#402820]/55">Select Variant</h3>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const variantLabel = variant.attributes?.map((attribute) => `${attribute.name}: ${attribute.value}`).join(' • ');
                  const isSelected = selectedVariantSku === variant.sku;
                  return (
                    <button
                      key={variant.sku}
                      type="button"
                      onClick={() => setSelectedVariantSku(variant.sku)}
                      className={`rounded-full border px-4 py-2 text-[13px] font-medium transition-all duration-200 ${isSelected
                        ? 'border-[#12372a] bg-[#12372a] text-[#fffaf4] shadow-[0_10px_20px_-14px_rgba(18,55,42,0.8)]'
                        : 'border-[#402820]/15 bg-[#fffaf4] text-[#2a1d17] hover:border-[#402820]/40'
                        }`}
                    >
                      {variantLabel || variant.sku}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Personalization */}
          {customizationOptions.length > 0 && (
            <div className="rounded-[1.5rem] border border-[#402820]/10 bg-white/80 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#402820]/55">Personalise Your Gift</h3>
                <span className="rounded-full bg-[#12372a]/10 px-2.5 py-1 text-[11px] font-semibold text-[#12372a]">
                  {customizationOptions.length} option{customizationOptions.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="mt-5 space-y-6">
                {customizationOptions.map((option) => {
                  const currentValue = customizationValues[option.key];
                  const error = validationErrors[option.key];

                  const renderField = () => {
                    if (option.type === 'image_upload' || option.type === 'multi_image_upload') {
                      return (
                        <div className="space-y-3">
                          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-charcoal/20 px-4 py-6 text-center transition-colors hover:border-primary-400 hover:bg-primary-50/40">
                            <HiOutlineCloudArrowUp size={24} className="text-charcoal/40" />
                            <span className="text-sm text-charcoal/60">
                              {uploadingOptions[option.key] ? 'Uploading…' : 'Click to upload or drag an image here'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple={option.type === 'multi_image_upload'}
                              onChange={(event) => handleImageUpload(option, event.target.files)}
                              className="hidden"
                            />
                          </label>
                          {option.type === 'multi_image_upload' && Array.isArray(currentValue) && currentValue.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {currentValue.map((url, index) => (
                                <img key={url} src={url} alt={`Uploaded reference ${index + 1}`} className="h-16 w-16 rounded-lg border border-charcoal/10 object-cover" />
                              ))}
                            </div>
                          )}
                          {option.type === 'image_upload' && typeof currentValue === 'string' && currentValue && (
                            <img src={currentValue} alt="Uploaded reference" className="h-16 w-16 rounded-lg border border-charcoal/10 object-cover" />
                          )}
                        </div>
                      );
                    }

                    if (option.type === 'multi_text_input') {
                      const values = Array.isArray(currentValue) ? currentValue : [];
                      return (
                        <div className="space-y-2">
                          {values.map((text, index) => (
                            <div key={`${option.key}-${index}`} className="flex items-center gap-2">
                              <input
                                value={text}
                                onChange={(event) => {
                                  const nextValues = [...values];
                                  nextValues[index] = event.target.value;
                                  updateCustomizationValue(option.key, nextValues);
                                }}
                                className="input-field"
                                placeholder={`Entry ${index + 1}`}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const nextValues = values.filter((_, itemIndex) => itemIndex !== index);
                                  updateCustomizationValue(option.key, nextValues);
                                }}
                                className="text-sm text-charcoal/60 hover:text-red-600"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => updateCustomizationValue(option.key, [...values, ''])}
                            className="text-sm font-medium text-primary-600 hover:text-primary-700"
                          >
                            + Add another
                          </button>
                        </div>
                      );
                    }

                    if (option.type === 'date_input') {
                      return (
                        <input
                          type="date"
                          value={currentValue || ''}
                          onChange={(event) => updateCustomizationValue(option.key, event.target.value)}
                          className="input-field"
                        />
                      );
                    }

                    if (option.type === 'text_color') {
                      return (
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={currentValue || '#000000'}
                            onChange={(event) => updateCustomizationValue(option.key, event.target.value)}
                            className="h-10 w-16 cursor-pointer rounded-lg border border-charcoal/15"
                          />
                          <span className="text-sm text-charcoal/60">{currentValue || '#000000'}</span>
                        </div>
                      );
                    }

                    if (['dropdown', 'font_selection', 'greeting_card', 'gift_wrapping'].includes(option.type)) {
                      return (
                        <select
                          value={currentValue || ''}
                          onChange={(event) => updateCustomizationValue(option.key, event.target.value)}
                          className="input-field"
                        >
                          <option value="">Select an option</option>
                          {option.choices?.map((choice) => (
                            <option key={choice} value={choice}>
                              {choice}
                            </option>
                          ))}
                        </select>
                      );
                    }

                    if (option.type === 'gift_message' || option.type === 'special_instructions') {
                      return (
                        <textarea
                          value={currentValue || ''}
                          onChange={(event) => updateCustomizationValue(option.key, event.target.value)}
                          rows={3}
                          maxLength={option.validation?.maxLength || 500}
                          placeholder={option.placeholder || ''}
                          className="input-field resize-none"
                        />
                      );
                    }

                    return (
                      <input
                        type="text"
                        value={currentValue || ''}
                        onChange={(event) => updateCustomizationValue(option.key, event.target.value)}
                        maxLength={option.validation?.maxLength || 100}
                        placeholder={option.placeholder || ''}
                        className="input-field"
                      />
                    );
                  };

                  return (
                    <div key={option.key} className={error ? 'rounded-xl ring-1 ring-red-200' : ''}>
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-sm font-medium text-charcoal">
                          {option.label}
                          {option.isRequired ? <span className="text-primary-600"> *</span> : null}
                        </label>
                        {option.additionalPrice > 0 && (
                          <span className="text-xs font-medium text-primary-600">+ ₹{option.additionalPrice}</span>
                        )}
                      </div>
                      {option.helpText && <p className="mt-1 text-xs text-charcoal/60">{option.helpText}</p>}
                      <div className="mt-2">{renderField()}</div>
                      {option.validation?.maxLength && (
                        <p className="mt-1 text-xs text-charcoal/50">Max {option.validation.maxLength} characters</p>
                      )}
                      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {customizationOptions.length > 0 && (
            <PersonalizationPreview
              customizationOptions={customizationOptions}
              customizationValues={customizationValues}
              productImage={product.images?.[activeImage] || product.images?.[0]}
              productName={product.name}
            />
          )}

          {/* Quantity + Add to cart */}
          <div className="rounded-[1.5rem] border border-[#402820]/10 bg-white/85 p-4 shadow-[0_20px_50px_-40px_rgba(42,29,23,0.5)] sm:p-5">
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#402820]/60">
              <span className="inline-flex items-center gap-1.5">
                <HiOutlineTruck size={15} className="shrink-0 text-[#8e1b32]" />
                {customizationOptions.length > 0 ? 'Personalised · 6–9 day estimate' : 'Delivers in 4–7 days'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HiOutlineGiftTop size={15} className="shrink-0 text-[#8e1b32]" />
                Premium gift packaging
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HiOutlineArrowUturnLeft size={15} className="shrink-0 text-[#8e1b32]" />
                {customizationOptions.length > 0 ? 'Made to order · quality guaranteed' : 'Replacement support for eligible defects'}
              </span>
            </div>

          <div className="mt-4">
            <DeliveryPincodeChecker personalized={customizationOptions.length > 0} />
          </div>

          <div className="sticky bottom-0 left-0 right-0 z-20 -mx-4 mt-4 flex flex-row items-center gap-4 border-t border-charcoal/10 bg-white/90 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-8px_30px_-15px_rgba(0,0,0,0.15)] backdrop-blur-md sm:static sm:mx-0 sm:mt-4 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
            <div className="flex h-12 items-center gap-2 rounded-full border border-charcoal/20 bg-white px-1 shadow-sm">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal/70 transition-colors hover:bg-charcoal/5 hover:text-charcoal"
              >
                <HiOutlineMinus size={18} />
              </button>
              <span className="w-6 text-center text-sm font-semibold text-charcoal">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal/70 transition-colors hover:bg-charcoal/5 hover:text-charcoal"
              >
                <HiOutlinePlus size={18} />
              </button>
            </div>

            <Button onClick={handleAddToCart} isLoading={isAdding} className="h-12 flex-1 rounded-full sm:min-w-[15rem] sm:flex-none">
              {`Add to Cart · ₹${(estimatedUnitPrice * quantity).toFixed(2)}`}
            </Button>

            {/* Promotion text below Add to Cart */}
            {topPromotion && (
              <p className="mt-2 text-xs text-charcoal/60 sm:mt-0 sm:ml-auto sm:w-auto">
                {renderProductCardBenefit(topPromotion)}
              </p>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Structured description */}
      <div className="mt-14 max-w-3xl sm:mt-20">
        <p className="page-eyebrow">The Details</p>
        <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-[-0.01em] text-[#2a1d17] sm:text-3xl">
          Product Details
        </h2>
        <div className="mt-5 rounded-[1.5rem] border border-[#402820]/10 bg-white/80 px-5 py-1 sm:px-6">
          <Accordion items={accordionItems} />
        </div>
      </div>

      <div className="mt-14 sm:mt-20">
        <CrossSellProducts excludeProductIds={[product._id]} limit={4} />
      </div>
    </div>
  );
};

export default ProductDetailPage;
