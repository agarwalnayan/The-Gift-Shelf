import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiHeart,
  HiOutlineEye,
  HiOutlineHeart,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineStar,
  HiStar,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { toggleWishlistApi } from '../../api/authApi.js';
import PromotionRibbon from '../product/PromotionRibbon.jsx';
import BadgeChip from '../product/BadgeChip.jsx';
import QuickViewModal from '../product/QuickViewModal.jsx';

const formatINR = (value) => Number(value || 0).toLocaleString('en-IN');

const RatingStars = ({ rating, count }) => (
  <span className="inline-flex items-center justify-center gap-1.5">
    <span className="inline-flex items-center gap-0.5 text-[#e0a526]" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < Math.round(rating);
        return filled ? (
          <HiStar key={index} size={13} />
        ) : (
          <HiOutlineStar key={index} size={13} className="text-[#d9b36a]/70" />
        );
      })}
    </span>
    {count > 0 ? (
      <span className="text-[11.5px] font-medium text-[#402820]/70">{count}</span>
    ) : (
      <span className="sr-only">Rated {rating.toFixed(1)} out of 5</span>
    )}
  </span>
);

const ProductCard3D = ({ product, compact = false, showBundleBadge = false, alreadyInCart = false, onAddToCart }) => {
  const { user, setUser } = useAuth();
  const { addItem } = useCart();
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const finalPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const savingsPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const isPersonalizable = (product.customizationOptions || []).some((opt) => opt.isEnabled);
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
  const primaryImage = product.images?.[0]?.url;
  const secondaryImage = product.images?.[1]?.url;

  const isWishlisted = (user?.wishlist || []).some(
    (id) => (typeof id === 'string' ? id : id?.toString()) === product._id
  );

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
    if (isAdding) return;
    setIsAdding(true);
    try {
      await addItem(targetProduct._id, 1, {
        product: {
          ...targetProduct,
          finalPrice:
            targetProduct.discountPrice > 0 ? targetProduct.discountPrice : targetProduct.price,
        },
      });
      setIsQuickViewOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add item to bag');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="group relative block min-w-0">
      <div className="relative w-full overflow-hidden bg-[#f4eee4]">
        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
          className="relative block aspect-[6/5] w-full overflow-hidden"
        >
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover transition-all duration-700 ease-out ${
                secondaryImage
                  ? 'group-hover:scale-[1.025] group-hover:opacity-0'
                  : 'group-hover:scale-[1.025]'
              }`}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-2xl text-[#402820]/25">
              {product.name?.[0]}
            </span>
          )}

          {secondaryImage && (
            <img
              src={secondaryImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.025] group-hover:opacity-100"
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1f1611]/45 via-[#1f1611]/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:opacity-0" />

          {showPromotion && <PromotionRibbon promotion={topPromotion} compact={compact} />}
          {showBadge && <BadgeChip badge={topBadge} compact={compact} />}
        </Link>

        {/* Personalisable marker */}
        {isPersonalizable && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 hidden items-center gap-1 rounded-[3px] bg-[#fffaf4]/95 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#14552d] shadow-sm backdrop-blur-sm sm:inline-flex sm:text-[10px]">
            <HiOutlineSparkles size={11} />
            Personalisable
          </span>
        )}

        {showBundleBadge && (
          <span className="pointer-events-none absolute left-2.5 top-10 z-10 rounded-[3px] bg-[#8e1b32] px-2 py-1 text-[10px] font-semibold text-[#fffaf4] shadow-sm">
            Bundle saving
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={isTogglingWishlist}
          className="absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#fffaf4]/90 text-[#402820]/70 shadow-sm backdrop-blur transition-all duration-300 hover:scale-105 hover:bg-[#8e1b32] hover:text-white md:right-2.5 md:top-2.5 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {isWishlisted ? <HiHeart size={16} className="text-[#8e1b32]" /> : <HiOutlineHeart size={16} />}
        </button>

        {/* Hover actions — quiet on desktop, always reachable on touch */}
        <div className="absolute inset-x-0 bottom-0 z-10 hidden gap-2 p-2.5 transition-all duration-300 md:flex md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => setIsQuickViewOpen(true)}
            aria-label={`Quick view ${product.name}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fffaf4]/95 text-[#2a1d17] shadow-md transition-colors hover:bg-[#f3d59b]"
          >
            <HiOutlineEye size={16} />
          </button>

          {isPersonalizable ? (
            <Link
              to={productUrl}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#12372a] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#fffaf4] shadow-md transition-colors hover:bg-[#0d2a20]"
            >
              <HiOutlineSparkles size={13} />
              Personalise
            </Link>
          ) : (
            <button
              type="button"
              disabled={isAdding || alreadyInCart}
              onClick={() => (onAddToCart ? onAddToCart(product) : handleQuickAdd(product))}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#8e1b32] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#fffaf4] shadow-md transition-colors hover:bg-[#6f1427] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <HiOutlineShoppingBag size={13} />
              {isAdding ? 'Adding…' : alreadyInCart ? 'In Bag' : 'Quick Add'}
            </button>
          )}
        </div>
      </div>

      {/* Caption block — clean, centred and editorial in the gifting-store style */}
      <div className="px-1.5 pt-3.5 text-center sm:px-2 sm:pt-4">
        <Link to={productUrl} className="block focus:outline-none focus-visible:underline">
          <h3 className="line-clamp-3 font-display text-[15.5px] font-medium leading-[1.32] text-[#3b2b24] transition-colors group-hover:text-[#8e1b32] sm:text-[17px]">
            {product.name}
          </h3>
        </Link>

        {ratingValue > 0 && (
          <div className="mt-1.5">
            <RatingStars rating={ratingValue} count={reviewCount} />
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {hasDiscount && (
            <span className="text-[13px] text-[#402820]/55 line-through">
              ₹{formatINR(product.price)}
            </span>
          )}
          <span className="font-display text-[17px] font-semibold text-[#2a1d17]">
            ₹{formatINR(finalPrice)}
          </span>
          {hasDiscount && savingsPct > 0 && (
            <span className="rounded-[3px] bg-[#8e1b32] px-2 py-[3px] text-[9.5px] font-bold uppercase leading-none tracking-[0.04em] text-[#fffaf4]">
              Save {savingsPct}%
            </span>
          )}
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
