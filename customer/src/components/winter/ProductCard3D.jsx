import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiHeart,
  HiOutlineEye,
  HiOutlineHeart,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiStar,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useWinterAmbience } from '../../context/WinterAmbienceContext.jsx';
import { toggleWishlistApi } from '../../api/authApi.js';
import PromotionRibbon from '../product/PromotionRibbon.jsx';
import BadgeChip from '../product/BadgeChip.jsx';
import QuickViewModal from '../product/QuickViewModal.jsx';

const ProductCard3D = ({ product, compact = false }) => {
  const { user, setUser } = useAuth();
  const { addItem } = useCart();
  const { motionEnabled } = useWinterAmbience();
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const finalPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const savingsPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const isPersonalizable = (product.customizationOptions || []).some((opt) => opt.isEnabled);
  const isLowStock = typeof product.stock === 'number' && product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;
  const ratingValue = Number(product.ratingsAverage ?? product.averageRating ?? product.rating ?? 0);
  const reviewCount = Number(product.ratingsCount ?? product.numReviews ?? product.reviewCount ?? 0);

  // Highest priority promotion and badge
  const topPromotion = (product.promotions || [])
    .filter((p) => p.isActive !== false)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];

  const topBadge = (product.badges || [])
    .filter((b) => b.active)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];

  const showPromotion = Boolean(topPromotion);
  const showBadge = !showPromotion && Boolean(topBadge);
  const productUrl = `/products/${product.slug}`;

  const isWishlisted = (user?.wishlist || []).some(
    (id) => (typeof id === 'string' ? id : id?.toString()) === product._id
  );

  const handlePointerMove = (event) => {
    if (!motionEnabled || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7, active: true });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, active: false });

  const handleWishlist = async () => {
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

  const handleQuickAdd = async (targetProduct) => {
    if (isAdding || targetProduct.stock === 0) return;
    setIsAdding(true);
    try {
      await addItem(targetProduct._id, 1, {
        product: { ...targetProduct, finalPrice: targetProduct.discountPrice > 0 ? targetProduct.discountPrice : targetProduct.price },
      });
      setIsQuickViewOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add item to bag');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div
      className="product-card-3d-stage group block min-w-0"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div
        className="product-card-3d"
        style={
          motionEnabled && tilt.active
            ? {
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(6px)`,
              }
            : undefined
        }
      >
        <div
          className={`relative w-full overflow-hidden rounded-[1.35rem] bg-white shadow-sm ring-1 ring-[#b78a3c]/15 transition-all duration-300 group-hover:shadow-[0_22px_45px_-22px_rgba(64,40,32,0.42)] group-hover:ring-[#b78a3c]/35 ${
            compact ? 'aspect-[3/4]' : 'aspect-[4/5]'
          }`}
        >
          {/* Subtle champagne-gold frost rim highlight on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[#e8bd67]/75 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          <Link to={productUrl} aria-label={`View ${product.name}`} className="absolute inset-0 z-0">
            <img
              src={product.images?.[0]?.url}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#232019]/65 via-[#232019]/15 to-transparent opacity-100 transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100" />
            {showPromotion && <PromotionRibbon promotion={topPromotion} compact={compact} />}
            {showBadge && <BadgeChip badge={topBadge} compact={compact} />}
          </Link>

          {/* Status badges stack (Personalizable / Limited Winter Stock) */}
          <div
            className={`pointer-events-none absolute left-2 z-10 flex flex-col gap-1 ${
              showPromotion || showBadge ? (compact ? 'top-10' : 'top-11') : compact ? 'top-4' : 'top-5'
            }`}
          >
            {isPersonalizable && (
              <span className="inline-flex w-fit items-center gap-1 rounded-full border border-white/60 bg-[#fffaf4]/92 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#166534] shadow-sm backdrop-blur-sm sm:text-[10px]">
                <HiOutlineSparkles size={10} />
                Personalizable
              </span>
            )}
            {isLowStock && (
              <span className="inline-flex w-fit items-center rounded-full bg-[#8e1b32]/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#fffaf4] shadow-sm sm:text-[10px]">
                Only {product.stock} left
              </span>
            )}
            {isOutOfStock && (
              <span className="inline-flex w-fit items-center rounded-full bg-[#402820]/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#fffaf4] shadow-sm sm:text-[10px]">
                Sold out
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            disabled={isTogglingWishlist}
            className={`absolute z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#402820]/70 shadow-sm transition-all duration-300 hover:scale-110 hover:bg-[#8e1b32] hover:text-white ${
              compact ? 'right-2 top-2' : 'right-3 top-3'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {isWishlisted ? <HiHeart size={16} className="text-[#b91c3d]" /> : <HiOutlineHeart size={16} />}
          </button>

          {/* Action bar: Quick View + One-click Quick Add (or Personalize) */}
          <div
            className={`absolute inset-x-0 bottom-0 z-10 flex translate-y-0 gap-1.5 px-2.5 opacity-100 transition-all duration-300 md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 ${
              compact ? 'pb-2' : 'pb-3'
            }`}
          >
            <button
              type="button"
              onClick={() => setIsQuickViewOpen(true)}
              aria-label={`Quick view ${product.name}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/95 text-[#402820] shadow-md backdrop-blur transition-colors hover:bg-[#f3d59b]"
            >
              <HiOutlineEye size={15} />
            </button>

            {isPersonalizable ? (
              <Link
                to={productUrl}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#166534] to-[#12372a] px-2.5 text-xs font-semibold text-white shadow-md backdrop-blur transition-all hover:brightness-110"
              >
                <HiOutlineSparkles size={13} />
                Personalize
              </Link>
            ) : (
              <button
                type="button"
                disabled={isAdding || isOutOfStock}
                onClick={() => handleQuickAdd(product)}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8e1b32] to-[#b91c3d] px-2.5 text-xs font-semibold text-white shadow-md backdrop-blur transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
              >
                <HiOutlineShoppingBag size={13} />
                {isOutOfStock ? 'Out of Stock' : isAdding ? 'Adding…' : 'Quick Add'}
              </button>
            )}
          </div>
        </div>

        <div className={compact ? 'mt-2.5' : 'mt-3'}>
          <Link to={productUrl} className="block">
            <div className="flex items-start justify-between gap-2">
              <h3
                className={`truncate font-medium text-[#232019] transition-colors group-hover:text-[#8e1b32] ${
                  compact ? 'text-xs' : 'text-sm'
                }`}
              >
                {product.name}
              </h3>
              {ratingValue > 0 && (
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-[#b78a3c]">
                  <HiStar size={12} />
                  {ratingValue.toFixed(1)}
                  {reviewCount > 0 && <span className="font-normal text-[#402820]/45">({reviewCount})</span>}
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className={`font-semibold text-[#402820] ${compact ? 'text-xs' : 'text-sm'}`}>
                ₹{finalPrice}
              </span>
              {hasDiscount && (
                <>
                  <span className={`text-[#402820]/40 line-through ${compact ? 'text-[10px]' : 'text-xs'}`}>
                    ₹{product.price}
                  </span>
                  {savingsPct > 0 && (
                    <span className="rounded bg-[#166534]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#166534]">
                      Save {savingsPct}%
                    </span>
                  )}
                </>
              )}
            </div>
          </Link>
        </div>
      </div>

      <QuickViewModal
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        onAddToBag={handleQuickAdd}
      />
    </div>
  );
};

export default ProductCard3D;
